import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppEmptyState, AppError, AppHeader, AppLoader, AppModal, AppText, AppTextInput} from '../../components/common';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import {MEMBER_STATUS, USER_LIMITS} from '../../constants/appConstants';
import * as MemberService from '../../services/MemberService';
import * as PermissionService from '../../services/PermissionService';
import {sanitizeMobileNumberInput, validateMobileNumber} from '../../utils/mobileNumber';

const MemberCard = ({member, onChangeStatus, onSaveDetails, onRemove, onPermissions, busy}) => {
  const [name, setName] = useState(member.user?.name || '');
  const [mobile, setMobile] = useState(member.user?.mobile || '');
  const [mobileError, setMobileError] = useState('');
  const [permissions, setPermissions] = useState(member.permissions);
  useEffect(() => {setName(member.user?.name || ''); setMobile(member.user?.mobile || ''); setPermissions(member.permissions); setMobileError('');}, [member]);
  const setPermission = async key => {
    const next = {...permissions, [key]: !permissions[key]};
    setPermissions(next);
    await onPermissions(member, next);
  };
  return <AppCard style={styles.memberCard}>
    <View style={styles.memberHeading}><View style={styles.memberIdentity}><AppText size="md" weight="bold">{member.clientIdentity || 'Identity pending'} · {member.user?.mobile || 'Unknown mobile'}</AppText><AppText size="xs" color={colors.textSecondary}>{member.status}</AppText></View><AppButton title={member.status === MEMBER_STATUS.ACTIVE ? 'Deactivate' : 'Activate'} variant="outline" onPress={() => onChangeStatus(member, member.status === MEMBER_STATUS.ACTIVE ? MEMBER_STATUS.INACTIVE : MEMBER_STATUS.ACTIVE)} style={styles.smallButton} /></View>
    <AppTextInput label="Member name" value={name} onChangeText={setName} placeholder="Name" style={styles.nameInput} />
    <AppTextInput label="Mobile number" value={mobile} onChangeText={value => {setMobile(sanitizeMobileNumberInput(value)); setMobileError('');}} placeholder="10-digit number" keyboardType="number-pad" error={mobileError} />
    <AppText size="xs" color={colors.textMuted} style={styles.mobileHint}>The mobile number is shared across this user's GSM associations.</AppText>
    <AppButton title="Save changes" variant="secondary" onPress={() => {
      const validation = validateMobileNumber(mobile);
      if (!validation.valid) {setMobileError(validation.message); return;}
      onSaveDetails(member, {name, mobile: validation.value});
    }} disabled={!name.trim() || (name.trim() === member.user?.name && mobile === member.user?.mobile)} style={styles.smallButton} />
    <View style={styles.permissionRow}><View style={styles.permissionDescription}><AppText size="sm" weight="bold">Read live data</AppText><AppText size="xs" color={colors.textSecondary}>Controls telemetry visibility.</AppText></View><AppButton title={permissions.canRead ? 'Allowed' : 'Blocked'} variant={permissions.canRead ? 'primary' : 'outline'} onPress={() => setPermission('canRead')} loading={busy} style={styles.permissionButton} /></View>
    <View style={styles.permissionRow}><View style={styles.permissionDescription}><AppText size="sm" weight="bold">Send commands</AppText><AppText size="xs" color={colors.textSecondary}>Independent of read access.</AppText></View><AppButton title={permissions.canCommand ? 'Allowed' : 'Blocked'} variant={permissions.canCommand ? 'primary' : 'outline'} onPress={() => setPermission('canCommand')} loading={busy} style={styles.permissionButton} /></View>
    <AppButton title="Remove from this GSM" variant="outline" onPress={() => onRemove(member)} style={styles.removeButton} />
  </AppCard>;
};

const MemberManagementScreen = ({session, onBack}) => {
  const actor = useMemo(() => ({role: session.association.role, gsmId: session.machine.id, permissions: session.association.permissions}), [session]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mobile, setMobile] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState(null);
  const [permissionBusyId, setPermissionBusyId] = useState(null);
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await MemberService.listMembers({gsmId: session.machine.id, actor}); setMembers(response.data); }
    catch (e) {setError(e.message);}
    finally {setLoading(false);}
  }, [actor, session.machine.id]);
  useEffect(() => {refresh();}, [refresh]);
  const add = async () => {
    const validation = validateMobileNumber(mobile);
    if (!validation.valid) {setMobileError(validation.message); return;}
    setBusy(true); setError('');
    try {const response = await MemberService.addMember({gsmId: session.machine.id, mobile: validation.value, actor}); setMembers(current => [...current, response.data]); setMobile(''); setMobileError(''); setShowAdd(false);}
    catch (e) {setError(e.message);}
    finally {setBusy(false);}
  };
  const update = async (member, changes) => {
    setError('');
    try {const response = await MemberService.updateMember({gsmId: session.machine.id, memberId: member.id, changes, actor}); setMembers(current => current.map(item => item.id === member.id ? response.data : item));}
    catch (e) {setError(e.message);}
  };
  const updatePermission = async (member, permissions) => {
    setPermissionBusyId(member.id); setError('');
    try {const response = await PermissionService.updatePermissions({memberId: member.id, permissions, actor}); setMembers(current => current.map(item => item.id === member.id ? {...item, permissions: response.data} : item));}
    catch (e) {setError(e.message); setMembers(current => current.map(item => item.id === member.id ? {...item, permissions: member.permissions} : item));}
    finally {setPermissionBusyId(null);}
  };
  const remove = async () => {
    setBusy(true); setError('');
    try {await MemberService.removeMember({gsmId: session.machine.id, memberId: pendingRemoval.id, actor}); setMembers(current => current.filter(item => item.id !== pendingRemoval.id)); setPendingRemoval(null);}
    catch (e) {setError(e.message);}
    finally {setBusy(false);}
  };
  const subCount = members.length;
  return <View style={styles.flex}>
    <AppHeader title="SUB members" subtitle={`${session.machine.gsmNumber} · ${subCount}/${USER_LIMITS.MAX_SUB_USERS} users`} onBack={onBack} />
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {error ? <AppError message={error} /> : null}
      <AppCard style={styles.infoCard}><AppText size="sm" weight="bold">Member capacity</AppText><AppText size="sm" color={colors.textSecondary}>{subCount}/{USER_LIMITS.MAX_SUB_USERS} SUB users · {Math.max(0, USER_LIMITS.MAX_SUB_USERS - subCount)} slots available. One MAIN + up to four SUB identities (SUB1–SUB4) per GSM.</AppText></AppCard>
      <AppButton title="Add SUB member" onPress={() => {setError(''); setShowAdd(true);}} disabled={subCount >= USER_LIMITS.MAX_SUB_USERS} style={styles.addButton} />
      {loading ? <AppLoader message="Loading members" /> : members.length === 0 ? <AppEmptyState title="No SUB members yet" description="Add a mobile number to give another user access to this GSM." /> : members.map(member => <MemberCard key={member.id} member={member} busy={permissionBusyId === member.id} onChangeStatus={(item, status) => update(item, {status})} onSaveDetails={(item, changes) => update(item, changes)} onPermissions={updatePermission} onRemove={setPendingRemoval} />)}
    </ScrollView>
    <AppModal visible={showAdd} onClose={() => setShowAdd(false)}><AppText size="lg" weight="heavy">Add SUB member</AppText><AppText size="sm" color={colors.textSecondary} style={styles.modalCopy}>Enter a valid 10-digit Indian mobile number. The same person may have a different role on another GSM.</AppText><AppTextInput label="Mobile number" value={mobile} onChangeText={value => {setMobile(sanitizeMobileNumberInput(value)); setMobileError('');}} keyboardType="number-pad" placeholder="9876543210" error={mobileError} />{error ? <AppError message={error} /> : null}<AppButton title="Add member" loading={busy} onPress={add} style={styles.modalButton} /><AppButton title="Cancel" variant="outline" disabled={busy} onPress={() => {setShowAdd(false); setMobileError('');}} style={styles.modalButton} /></AppModal>
    <AppModal visible={Boolean(pendingRemoval)} onClose={() => setPendingRemoval(null)}><AppText size="lg" weight="heavy">Remove this member?</AppText><AppText size="sm" color={colors.textSecondary} style={styles.modalCopy}>This removes access to {session.machine.gsmNumber}. Their global user account and any other GSM access remain.</AppText>{error ? <AppError message={error} /> : null}<AppButton title="Remove member" variant="secondary" loading={busy} onPress={remove} style={styles.modalButton} /><AppButton title="Keep member" variant="outline" disabled={busy} onPress={() => setPendingRemoval(null)} style={styles.modalButton} /></AppModal>
  </View>;
};

const styles = StyleSheet.create({flex: {flex: 1}, content: {paddingHorizontal: wp(spacing.lg), paddingBottom: hp(24)}, infoCard: {marginBottom: hp(12), gap: hp(6)}, addButton: {marginBottom: hp(14)}, memberCard: {marginBottom: hp(12)}, memberHeading: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: wp(8)}, memberIdentity: {flex: 1, gap: hp(4)}, smallButton: {minHeight: hp(46), alignSelf: 'flex-start', marginTop: hp(10)}, nameInput: {marginTop: hp(12), marginBottom: hp(8)}, mobileHint: {marginTop: hp(5)}, permissionRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: hp(10), marginTop: hp(10), gap: wp(8)}, permissionDescription: {flex: 1, gap: hp(3)}, permissionButton: {minHeight: hp(46), minWidth: wp(84)}, removeButton: {marginTop: hp(12)}, modalCopy: {marginVertical: hp(12), lineHeight: hp(20)}, modalButton: {marginTop: hp(8)}});

export default MemberManagementScreen;
