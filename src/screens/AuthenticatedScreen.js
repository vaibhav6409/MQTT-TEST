import React from 'react';
import {StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppIcon, AppScreen, AppText} from '../components/common';
import {colors} from '../theme';
import {hp, wp} from '../utils/responsive';

const AuthenticatedScreen = ({session, onLogout}) => (
  <AppScreen style={styles.screen}>
    <View style={styles.content}>
      <AppCard style={styles.card} contentStyle={styles.cardContent}>
        <View style={styles.icon}><AppIcon name="check-circle-outline" size={34} color={colors.success}/></View>
        <AppText size="title" weight="heavy" style={styles.title}>Sign in successful</AppText>
        <AppText size="sm" color={colors.textSecondary} style={styles.description}>
          Your account is authenticated. The login response does not include machine details or MQTT permissions, so the machine dashboard cannot be opened yet.
        </AppText>
        <View style={styles.detail}><AppText size="xs" color={colors.textMuted}>USER ID</AppText><AppText size="sm" weight="semiBold">{session.userId || '—'}</AppText></View>
        <View style={styles.detail}><AppText size="xs" color={colors.textMuted}>ROLE</AppText><AppText size="sm" weight="semiBold">{session.role || '—'}</AppText></View>
        <AppText size="xs" color={colors.textSecondary} style={styles.note}>The profile or machine API response is needed to load the dashboard.</AppText>
        <AppButton title="Sign out" variant="outline" onPress={onLogout} style={styles.button}/>
      </AppCard>
    </View>
  </AppScreen>
);

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  content: {flex: 1, justifyContent: 'center', padding: wp(12)},
  card: {borderRadius: wp(12), backgroundColor: colors.white},
  cardContent: {padding: wp(22), alignItems: 'center'},
  icon: {width: wp(62), height: wp(62), borderRadius: wp(31), backgroundColor: '#E9F8EF', alignItems: 'center', justifyContent: 'center', marginBottom: hp(16)},
  title: {textAlign: 'center'},
  description: {textAlign: 'center', lineHeight: hp(21), marginTop: hp(9)},
  detail: {width: '100%', padding: wp(12), borderRadius: wp(11), backgroundColor: colors.surfaceMuted, marginTop: hp(12)},
  note: {textAlign: 'center', lineHeight: hp(18), marginTop: hp(16)},
  button: {width: '100%', marginTop: hp(20)},
});
export default AuthenticatedScreen;
