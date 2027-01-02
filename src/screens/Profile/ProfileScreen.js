import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppCard, AppHeader, AppText, AppScreen} from '../../components/common';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';

const ProfileScreen = ({session, onBack}) => <AppScreen style={styles.flex}><View style={styles.flex}>
  <AppHeader title="Profile" subtitle="Your GSM access" onBack={onBack} />
  <ScrollView contentContainerStyle={styles.content}>
    <AppCard style={styles.card}><AppText size="xs" weight="bold" color={colors.textSecondary}>MOBILE NUMBER</AppText><AppText size="lg" weight="heavy" style={styles.mobile}>{session.user.mobile}</AppText></AppCard>
    <AppText size="lg" weight="heavy" style={styles.heading}>Linked GSM devices</AppText>
    <AppText size="sm" color={colors.textSecondary} style={styles.hint}>To access another GSM, sign out and sign in again using that GSM ID.</AppText>
    {session.machines.map(machine => <AppCard key={machine.id} style={styles.machineCard}><AppText size="md" weight="bold">{machine.name}</AppText><AppText size="sm" color={colors.textSecondary} style={styles.machineLine}>{machine.gsmNumber} · {machine.association.clientIdentity || 'Identity pending'}</AppText><AppText size="xs" color={colors.textSecondary}>Read: {machine.association.permissions.canRead ? 'Allowed' : 'Blocked'} · Commands: {machine.association.permissions.canCommand ? 'Allowed' : 'Blocked'}</AppText>{machine.id === session.machine.id ? <AppText size="xs" weight="bold" color={colors.success} style={styles.current}>Current GSM</AppText> : null}</AppCard>)}
  </ScrollView>
</View></AppScreen>;

const styles = StyleSheet.create({flex: {flex: 1}, content: {paddingHorizontal: wp(spacing.lg), paddingBottom: hp(24)}, card: {marginBottom: hp(18)}, mobile: {marginTop: hp(6)}, heading: {marginBottom: hp(4)}, hint: {marginBottom: hp(10)}, machineCard: {marginBottom: hp(10)}, machineLine: {marginTop: hp(5), marginBottom: hp(5)}, current: {marginTop: hp(8)}});
export default ProfileScreen;
