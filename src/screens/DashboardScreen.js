import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppEmptyState, AppError, AppHeader, AppIcon, AppModal, AppText, AppScreen} from '../components/common';
import {colors, spacing} from '../theme';
import {hp, wp} from '../utils/responsive';
import * as MQTTService from '../repositories/MQTTRepository';
import {MOCK_MQTT_TOPICS} from '../mock/data/mqtt.mock';
import {USE_MOCK_DATA} from '../config/appConfig';
import {canCommand, canManageMembers, canRead} from '../utils/permissions';
import {getActiveFaults, parseGsmTelemetry} from '../services/gsmTelemetryParser';
import {buildMotorCommand, GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED, MOTOR_COMMANDS} from '../constants/gsmProtocol';

const METRICS = [['RYV', 'R-Y phase voltage'], ['YBV', 'Y-B phase voltage'], ['BRV', 'B-R phase voltage'], ['RC', 'R phase current'], ['YC', 'Y phase current'], ['BC', 'B phase current'], ['BATV', 'Battery voltage'], ['SIGP', 'Signal strength']];
const displayValue = value => value == null ? '—' : String(value);

const DashboardScreen = ({session, onLogout, onMembers, onMachineDetails, onMachineSettings, onProfile, onSettings}) => {
  const [connection, setConnection] = useState('DISCONNECTED');
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [command, setCommand] = useState({busy: false, message: '', error: ''});
  const [confirmationAction, setConfirmationAction] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const acknowledgementTimer = useRef(null);
  const commandPending = useRef(false);
  useEffect(() => {
    let mounted = true;
    const onMessage = event => {
      if (!mounted) return;
      setEvents(previous => [event, ...previous].slice(0, 20));
      if (event.kind === 'telemetry' && event.data) {
        try { const parsed = parseGsmTelemetry(event.data); setTelemetry({...parsed, deviceTimestamp: parsed.receivedAt, mock: event.mock === true, receivedAt: event.receivedAt || new Date().toISOString()}); }
        catch (parseError) { setError('Received malformed GSM telemetry.'); }
      }
      const acknowledgement = event.data?.Variables?.find?.(item => typeof item?.ClintResponse === 'string')?.ClintResponse;
      if (acknowledgement && commandPending.current) {
        clearTimeout(acknowledgementTimer.current);
        acknowledgementTimer.current = null;
        commandPending.current = false;
        setCommand(acknowledgement === 'CMD PROCESSED OK'
          ? {busy: false, message: 'Device acknowledged the motor command. Waiting for telemetry to confirm motor status.', error: ''}
          : {busy: false, message: '', error: 'The device returned a command response that is not a confirmed success.'});
      }
    };
    MQTTService.connect({gsmId: session.machine.id, association: session.association, onStatus: status => {
      if (!mounted) return;
      setConnection(status);
      if (status === 'DISCONNECTED' && commandPending.current) {
        clearTimeout(acknowledgementTimer.current);
        commandPending.current = false;
        setCommand({busy: false, message: '', error: 'MQTT disconnected before the device acknowledged the command.'});
      }
    }, onMessage, onError: mqttError => mounted && setError(mqttError?.message || 'MQTT connection failed.')})
      .then(() => session.association.permissions?.canRead ? MQTTService.subscribe([MOCK_MQTT_TOPICS.telemetry, MOCK_MQTT_TOPICS.faults], onMessage) : undefined)
      .catch(mqttError => mounted && setError(mqttError.message));
    return () => { mounted = false; clearTimeout(acknowledgementTimer.current); MQTTService.disconnect(session.machine.id); };
  }, [session.machine.id, session.association]);
  const activeFaults = useMemo(() => getActiveFaults(telemetry?.faultFlags), [telemetry]);
  const isConnected = connection === 'CONNECTED';
  const liveAllowed = canRead(session.association);
  const canSend = canCommand(session.association);
  const commandProtocolReady = USE_MOCK_DATA || GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED;
  const sendMotorCommand = async action => {
    setConfirmationAction(null);
    setCommand({busy: true, message: '', error: ''});
    try {
      const protocolCommand = MOTOR_COMMANDS[action];
      const payload = USE_MOCK_DATA
        ? {DataType: 'MobileClientCmd', CmdType: ['MoterCmd', [{ComandType: protocolCommand.commandType, ComandData: protocolCommand.commandData}]]}
        : buildMotorCommand({action, unitId: session.machine.id, mobile: session.user.mobile});
      const result = await MQTTService.publish({topic: USE_MOCK_DATA ? MOCK_MQTT_TOPICS.commands : undefined, payload, association: session.association});
      if (result.businessAcknowledgementPending) {
        commandPending.current = true;
        setCommand({busy: false, message: 'Command sent; waiting for a device acknowledgement.', error: ''});
        acknowledgementTimer.current = setTimeout(() => {commandPending.current = false; setCommand({busy: false, message: '', error: 'Timed out waiting for the device command acknowledgement.'});}, 15000);
      }
      else setCommand({busy: false, message: `Demo acknowledgement received for Motor ${action}.`, error: ''});
    } catch (commandError) {setCommand({busy: false, message: '', error: commandError.message});}
  };
  const faultStatus = activeFaults.length ? `Active: ${activeFaults.join(', ')}` : telemetry ? 'No active fault flags' : 'Waiting for telemetry';
  return <AppScreen><View style={styles.flex}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="Machine dashboard" subtitle={`${session.user.mobile} · ${session.association.clientIdentity || 'Identity pending'}`} right={<AppButton title="Sign out" variant="outline" onPress={onLogout} style={styles.signOut} />} />
      <AppCard style={styles.machineCard} contentStyle={styles.machineCardContent}>
        <View style={styles.rowBetween}><View style={styles.flex}><AppText size="xs" color="#C7D7F4" weight="bold">ACTIVE MACHINE</AppText><AppText size="xl" weight="heavy" color={colors.white} style={styles.machineTitle}>{session.machine.gsmNumber}</AppText><AppText size="sm" color="#D4DFF2">{session.machine.name}</AppText></View><View style={[styles.statusPill, {backgroundColor: isConnected ? colors.successBackground : colors.warningBackground}]}><View style={[styles.dot, {backgroundColor: isConnected ? colors.success : colors.warning}]} /><AppText size="xs" weight="bold">{connection}</AppText></View></View>
      </AppCard>
      <View style={styles.navigationActions}>
        <AppButton title="Machine Settings" variant="outline" onPress={onMachineSettings} style={styles.navAction} />
        <AppButton title="Machine details" variant="outline" onPress={onMachineDetails} style={styles.navAction} />
        {canManageMembers(session.association) ? <AppButton title="User Management" variant="outline" onPress={onMembers} style={styles.navAction} /> : null}
        <AppButton title="Profile" variant="outline" onPress={onProfile} style={styles.navAction} />
        {onSettings ? <AppButton title="Settings" variant="outline" onPress={onSettings} style={styles.navAction} /> : null}
      </View>
      {!liveAllowed ? <AppEmptyState title="Read access disabled" description="Ask the MAIN user to enable read permission for this association." /> : <>
        <View style={styles.sectionHeading}><AppText size="lg" weight="heavy">Live telemetry</AppText><AppText size="xs" weight="bold" color={telemetry?.mock || USE_MOCK_DATA ? colors.warning : colors.success}>{telemetry?.mock || USE_MOCK_DATA ? 'DEMO DATA' : 'LIVE DATA'}</AppText></View>
        <View style={styles.metricGrid}>{METRICS.map(([key, label]) => <AppCard key={key} style={styles.metric}><AppText size="xs" color={colors.textSecondary}>{label}</AppText><AppText size="xl" weight="heavy">{displayValue(telemetry?.telemetry?.[key])}</AppText><AppText size="xs" weight="bold" color={colors.primary}>{key}</AppText></AppCard>)}</View>
        <AppCard style={styles.infoCard}><AppText size="md" weight="bold">Machine status</AppText><AppText size="sm" color={colors.textSecondary}>Motor: {telemetry?.motorStatus?.state === 'ON' || telemetry?.motorStatus?.state === 'OFF' ? telemetry.motorStatus.state : 'Unknown · waiting for authoritative device status'}</AppText><AppText size="xs" color={colors.textMuted}>Last received (DT): {telemetry?.deviceTimestamp || 'Waiting for data'}</AppText><AppText size="sm" color={colors.textSecondary}>Fault status: {faultStatus}</AppText><AppText size="xs" color={colors.textMuted}>Protocol field: {telemetry ? 'FoultFlag' : 'Waiting for data'}</AppText></AppCard>
      </>}
      {error ? <AppError message={error} /> : null}
      <AppCard style={styles.commandCard}><AppText size="md" weight="heavy">Motor controls</AppText><AppText size="xs" color={colors.textSecondary}>Commands do not change the displayed motor status. Device telemetry remains authoritative.</AppText>{!canSend ? <AppText size="sm" color={colors.warning}>Command permission is disabled for this association.</AppText> : <View style={styles.commandButtons}><AppButton title="Motor ON" loading={command.busy} disabled={!isConnected || command.busy || commandPending.current || !commandProtocolReady} onPress={() => setConfirmationAction('ON')} style={styles.commandButton} /><AppButton title="Motor OFF" variant="outline" loading={command.busy} disabled={!isConnected || command.busy || commandPending.current || !commandProtocolReady} onPress={() => setConfirmationAction('OFF')} style={styles.commandButton} /></View>}{canSend && !commandProtocolReady ? <AppText size="xs" color={colors.warning}>Live motor commands are disabled until firmware protocol IDs and payloads are confirmed.</AppText> : null}{canSend && !isConnected ? <AppText size="xs" color={colors.warning}>Connect to MQTT before sending a command.</AppText> : null}{command.error ? <AppError message={command.error} /> : null}{command.message ? <AppText size="sm" color={command.message.includes('Demo') ? colors.warning : colors.textSecondary}>{command.message}</AppText> : null}</AppCard>
      <AppModal visible={Boolean(confirmationAction)} onClose={() => setConfirmationAction(null)}><AppText size="lg" weight="bold">Confirm Motor {confirmationAction}?</AppText><AppText size="sm" color={colors.textSecondary} style={styles.confirmationCopy}>Send this command to {session.machine.gsmNumber}? The displayed motor status will only change when new device telemetry arrives.</AppText><View style={styles.confirmationActions}><AppButton title="Cancel" variant="outline" onPress={() => setConfirmationAction(null)} style={styles.confirmationButton} /><AppButton title="Confirm" onPress={() => sendMotorCommand(confirmationAction)} style={styles.confirmationButton} /></View></AppModal>
      <View style={styles.sectionHeading}><AppText size="lg" weight="heavy">Activity</AppText><AppText size="sm" color={colors.textSecondary}>{events.length} events</AppText></View>
      {!liveAllowed ? null : events.length === 0 ? <AppEmptyState icon={<AppIcon name="access-point" size={30} color={colors.textMuted} />} title="Waiting for machine data" description="Telemetry and fault messages appear when received from the authorized MQTT topics." /> : events.map((event, index) => <AppCard key={`${event.kind}-${event.receivedAt}-${index}`} style={styles.eventCard}><View style={styles.rowBetween}><AppText size="xs" weight="heavy" color={event.kind === 'fault' ? colors.warning : colors.primary}>{event.kind.toUpperCase()}{event.mock ? ' · DEMO' : ''}</AppText><AppText size="xs" color={colors.textMuted}>{formatTime(event.receivedAt)}</AppText></View><AppText size="sm" color={colors.textSecondary}>{event.data?.DataType || event.data?.message || 'Message received'}</AppText></AppCard>)}
    </ScrollView>
  </View></AppScreen>;
};
const formatTime = value => {try {return new Date(value).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});} catch (error) {return '—';}};
const styles = StyleSheet.create({flex: {flex: 1}, content: {paddingHorizontal: wp(spacing.lg), paddingTop: hp(spacing.sm), paddingBottom: hp(36)}, signOut: {minHeight: hp(46), paddingHorizontal: wp(10)}, machineCard: {marginBottom: hp(16), borderRadius: wp(18), borderColor: '#1B3D6D', backgroundColor: '#17345F', shadowColor: '#102B55', shadowOpacity: 0.14, shadowRadius: wp(14), shadowOffset: {width: 0, height: hp(6)}, elevation: 5}, machineCardContent: {paddingVertical: hp(20)}, rowBetween: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: wp(10)}, machineTitle: {marginTop: hp(4)}, statusPill: {flexDirection: 'row', borderRadius: wp(16), paddingHorizontal: wp(10), paddingVertical: hp(7), gap: wp(5), backgroundColor: '#FFFFFF'}, dot: {width: wp(8), height: wp(8), borderRadius: wp(4)}, navigationActions: {flexDirection: 'row', flexWrap: 'wrap', gap: wp(9), marginBottom: hp(20)}, navAction: {width: '48%', minHeight: hp(48), paddingHorizontal: wp(6), borderRadius: wp(12)}, sectionHeading: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp(10), marginTop: hp(8)}, metricGrid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between'}, metric: {width: '48.5%', minHeight: hp(100), marginBottom: hp(10), gap: hp(5), borderRadius: wp(15)}, infoCard: {gap: hp(8), marginVertical: hp(6), borderRadius: wp(16)}, commandCard: {gap: hp(9), marginVertical: hp(12), borderRadius: wp(16)}, commandButtons: {flexDirection: 'row', gap: wp(8)}, commandButton: {flex: 1}, eventCard: {marginBottom: hp(8)}, confirmationCopy: {marginTop: hp(8), marginBottom: hp(16)}, confirmationActions: {flexDirection: 'row', gap: wp(10)}, confirmationButton: {flex: 1}});
export default DashboardScreen;
