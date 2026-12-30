import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppCard, AppEmptyState, AppError, AppHeader, AppLoader, AppText} from '../../components/common';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import * as MachineService from '../../services/MachineService';
import {canRead} from '../../utils/permissions';
import {USE_MOCK_DATA} from '../../config/appConfig';

const MachineDetailsScreen = ({session, onBack}) => {
  const [machine, setMachine] = useState(null);
  const [faults, setFaults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (!canRead(session.association)) {
      setMachine(session.machine);
      setLoading(false);
      return () => {active = false;};
    }
    Promise.allSettled([
      MachineService.getMachine(session.machine.id, session.association),
      MachineService.getFaults(session.machine.id, session.association),
    ]).then(([machineResult, faultResult]) => {
      if (!active) return;
      if (machineResult.status === 'fulfilled') setMachine(machineResult.value.data);
      else setError(machineResult.reason?.message || 'Unable to load machine details.');
      if (faultResult.status === 'fulfilled') setFaults(faultResult.value.data);
      else setError(current => current ? `${current} ${faultResult.reason?.message || 'Unable to load faults.'}` : faultResult.reason?.message || 'Unable to load faults.');
    }).finally(() => {if (active) setLoading(false);});
    return () => {active = false;};
  }, [session.machine, session.association]);
  return <View style={styles.flex}><AppHeader title="Machine details" subtitle={session.machine.gsmNumber} onBack={onBack} /><ScrollView contentContainerStyle={styles.content}>
    {error ? <AppError message={error} /> : null}{loading ? <AppLoader message="Loading machine" /> : machine ? <>
      <AppCard style={styles.card}><AppText size="xs" weight="bold" color={colors.textSecondary}>MACHINE</AppText><AppText size="xl" weight="heavy" style={styles.machineName}>{machine.name}</AppText><AppText size="sm" color={colors.textSecondary}>{machine.gsmNumber}</AppText><View style={styles.status}><AppText size="sm" weight="bold" color={machine.status === 'ONLINE' ? colors.success : colors.warning}>{machine.status}</AppText></View></AppCard>
      {canRead(session.association) ? <>
        <AppText size="lg" weight="heavy" style={styles.heading}>{USE_MOCK_DATA ? 'Demonstration telemetry' : 'Telemetry'}</AppText>{USE_MOCK_DATA ? <AppText size="xs" color={colors.textMuted} style={styles.hint}>Example fields only. Final GSM payload fields await hardware confirmation.</AppText> : null}
        {machine.telemetry?.fields?.map(field => <AppCard key={field.label} style={styles.dataCard}><View style={styles.dataRow}><AppText size="sm" color={colors.textSecondary}>{field.label}</AppText><AppText size="sm" weight="bold">{field.value}</AppText></View></AppCard>)}
        <AppText size="lg" weight="heavy" style={styles.heading}>Faults</AppText>{faults.length ? faults.map(fault => <AppCard key={fault.id} style={styles.faultCard}><AppText size="sm" weight="bold" color={fault.severity === 'CRITICAL' ? colors.error : colors.warning}>{fault.severity}</AppText><AppText size="md" weight="medium">{fault.message}</AppText><AppText size="xs" color={colors.textMuted}>{fault.occurredAt}</AppText></AppCard>) : <AppEmptyState title="No active faults" description={USE_MOCK_DATA ? 'There are no sample faults for this machine.' : 'There are no active faults reported for this machine.'} style={styles.empty} />}
      </> : <AppEmptyState title="Read access disabled" description="Live telemetry and faults are hidden for this GSM association." />}
    </> : null}
  </ScrollView></View>;
};

const styles = StyleSheet.create({flex: {flex: 1}, content: {paddingHorizontal: wp(spacing.lg), paddingBottom: hp(28)}, card: {marginBottom: hp(18)}, machineName: {marginTop: hp(6)}, status: {alignSelf: 'flex-start', borderRadius: wp(8), paddingHorizontal: wp(10), paddingVertical: hp(6), backgroundColor: colors.successBackground, marginTop: hp(12)}, heading: {marginBottom: hp(5), marginTop: hp(8)}, hint: {marginBottom: hp(10)}, dataCard: {marginBottom: hp(8)}, dataRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: wp(10)}, faultCard: {marginBottom: hp(8), gap: hp(6)}, empty: {paddingTop: hp(18)}});
export default MachineDetailsScreen;
