import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppHeader, AppText, AppScreen} from '../../components/common';
import {APP_ENV, APP_NAME, USE_MOCK_DATA} from '../../config/appConfig';
import {URLS} from '../../constants/urls';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import {getVersionLabel} from '../../utils/versionUtils';

const SettingsScreen = ({onBack, onLogout}) => <AppScreen style={styles.flex}><View style={styles.flex}>
  <AppHeader title="Settings" subtitle="Application information" onBack={onBack} />
  <ScrollView contentContainerStyle={styles.content}>
    <AppCard style={styles.card}><AppText size="lg" weight="heavy">{APP_NAME}</AppText><AppText size="sm" color={colors.textSecondary} style={styles.text}>{getVersionLabel()}</AppText><AppText size="sm" color={colors.textSecondary}>Environment: {APP_ENV}</AppText><AppText size="sm" weight="bold" color={USE_MOCK_DATA ? colors.warning : colors.success} style={styles.text}>{USE_MOCK_DATA ? 'Using mock services' : 'Using live API services'}</AppText></AppCard>
    <AppCard style={styles.card}><AppText size="md" weight="bold">Support links</AppText><AppText size="sm" color={colors.textSecondary} style={styles.text}>Privacy and support links will appear here when provided by the product owner.</AppText>{URLS.privacyPolicy ? <AppText size="sm" color={colors.primary}>{URLS.privacyPolicy}</AppText> : null}</AppCard>
    <AppButton title="Sign out" variant="secondary" onPress={onLogout} style={styles.logout} />
    <AppText size="xs" color={colors.textMuted} align="center" style={styles.releaseNote}>Release version comes from package.json. Update its semantic version before release; Android versionCode is derived from major, minor and patch.</AppText>
  </ScrollView>
</View></AppScreen>;

const styles = StyleSheet.create({flex: {flex: 1}, content: {paddingHorizontal: wp(spacing.lg), paddingBottom: hp(24)}, card: {marginBottom: hp(12)}, text: {marginTop: hp(8)}, logout: {marginTop: hp(12)}, releaseNote: {marginTop: hp(16), lineHeight: hp(17)}});
export default SettingsScreen;
