import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppError, AppIcon, AppText, AppTextInput} from '../../components/common';
import AppScreen from '../../components/common/AppScreen';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import {sanitizeMobileNumberInput, validateMobileNumber} from '../../utils/mobileNumber';

const LoginScreen = ({onSubmit, onRegister, busy, error, locationReady, locationError}) => {
  const [mobile, setMobile] = useState('');
  const [gsm, setGsm] = useState('');
  const [errors, setErrors] = useState({});
  const submit = () => {
    const next = {};
    const mobileResult = validateMobileNumber(mobile);
    if (!mobileResult.valid) next.mobile = mobileResult.message;
    if (!/^[A-Za-z0-9-]{3,32}$/.test(gsm.trim())) next.gsm = 'Enter a valid GSM IMEI number or GSM ID.';
    setErrors(next);
    if (!Object.keys(next).length) onSubmit({mobile: mobileResult.value, gsmNumber: gsm.trim()});
  };

  return (
    <AppScreen style={styles.screen} statusBarStyle="dark-content">
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <View style={styles.container}>
          <View style={styles.brand}>
            <View style={styles.logo}><AppIcon name="access-point-network" size={26} color={colors.primary} /></View>
            <View style={styles.brandText}>
              <AppText size="lg" weight="heavy">SNR MOTOR CONTROL</AppText>
              <AppText size="xs" color={colors.textSecondary}>WIRELESS MOTOR MANAGEMENT</AppText>
            </View>
          </View>
          <View style={styles.intro}>
            <AppText size="display" weight="heavy">Welcome back</AppText>
            <AppText size="sm" color={colors.textSecondary} style={styles.tagline}>Monitor and control your machine with ease.</AppText>
          </View>
          <AppCard style={styles.card} contentStyle={styles.cardContent}>
            <View style={styles.cardTitleRow}>
              <View style={styles.cardTitleCopy}>
                <AppText size="title" weight="heavy">Sign in</AppText>
                <AppText size="xs" color={colors.textSecondary} style={styles.helper}>Enter your registered details to continue.</AppText>
              </View>
              <View style={styles.cardIcon}><AppIcon name="login-variant" size={22} color={colors.primary} /></View>
            </View>
            <View style={styles.field}>
              <AppTextInput label="Mobile number" value={mobile} onChangeText={v => {setMobile(sanitizeMobileNumberInput(v)); setErrors(p => ({...p, mobile: ''}));}} placeholder="10-digit mobile number" keyboardType="number-pad" maxLength={10} error={errors.mobile} editable={!busy} returnKeyType="next" />
            </View>
            <View style={styles.field}>
              <AppTextInput label="GSM IMEI / Machine ID" value={gsm} onChangeText={v => {setGsm(v); setErrors(p => ({...p, gsm: ''}));}} placeholder="Enter GSM identifier" autoCapitalize="characters" error={errors.gsm} editable={!busy} returnKeyType="done" onSubmitEditing={submit} />
            </View>
            <View style={styles.location}>
              <View style={[styles.dot, {backgroundColor: locationReady ? colors.success : colors.warning}]} />
              <AppText size="xs" color={colors.textSecondary}>{locationReady ? 'Device location ready' : locationError ? 'Location will be retried on sign in' : 'Getting device location…'}</AppText>
            </View>
            {error ? <AppError message={error} /> : null}
            <AppButton title="Sign in" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="arrow-right" size={18} color={colors.white} />} style={styles.primaryButton} />
            <View style={styles.bottomRow}>
              <AppText size="sm" color={colors.textSecondary}>New user?</AppText>
              <AppButton title="Create account" variant="outline" onPress={onRegister} disabled={busy} style={styles.registerButton} />
            </View>
          </AppCard>
          <View style={styles.footer}>
            <AppIcon name="shield-check-outline" size={14} color={colors.textMuted} />
            <AppText size="xs" color={colors.textSecondary}>Secure access to your connected machine</AppText>
          </View>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
};
const styles = StyleSheet.create({
  screen: {backgroundColor: colors.background}, flex: {flex: 1},
  container: {flex: 1, paddingHorizontal: wp(18), paddingTop: hp(22), paddingBottom: hp(14), justifyContent: 'space-between'},
  brand: {flexDirection: 'row', alignItems: 'center', gap: wp(11)},
  logo: {width: wp(48), height: wp(48), borderRadius: wp(12), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border},
  brandText: {gap: hp(2)}, intro: {marginTop: hp(16), marginBottom: hp(14)}, tagline: {marginTop: hp(5)},
  card: {borderRadius: wp(12), borderColor: colors.border, backgroundColor: colors.surface, shadowColor: '#172B3A', shadowOpacity: 0.05, shadowRadius: wp(12), shadowOffset: {width: 0, height: hp(4)}, elevation: 2},
  cardContent: {paddingHorizontal: wp(15), paddingVertical: hp(18)},
  cardTitleRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp(18)},
  cardTitleCopy: {flex: 1}, helper: {marginTop: hp(4)},
  cardIcon: {width: wp(42), height: wp(42), borderRadius: wp(10), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  field: {marginBottom: hp(13)}, location: {flexDirection: 'row', alignItems: 'center', gap: wp(7), marginTop: hp(1), marginBottom: hp(14)},
  dot: {width: wp(7), height: wp(7), borderRadius: wp(4)},
  primaryButton: {minHeight: hp(49), borderRadius: wp(9), backgroundColor: colors.primary, borderColor: colors.primary},
  bottomRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(10), marginTop: hp(14)},
  registerButton: {minHeight: hp(38), paddingVertical: hp(5), paddingHorizontal: wp(13), borderRadius: wp(8)},
  footer: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(6), marginTop: hp(12)},
});
export default LoginScreen;
