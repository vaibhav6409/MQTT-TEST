import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {AppBrand, AppButton, AppCard, AppError, AppIcon, AppText, AppTextInput} from '../../components/common';
import AppScreen from '../../components/common/AppScreen';
import {colors, spacing, typography} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import {sanitizeMobileNumberInput, validateMobileNumber} from '../../utils/mobileNumber';

const LoginScreen = ({onSubmit, onRegister, busy, error, locationError, onClearError}) => {
  const [mobile, setMobile] = useState('');
  const [gsm, setGsm] = useState('');
  const [errors, setErrors] = useState({});
  const submit = () => {
    onClearError();
    const next = {};
    const mobileResult = validateMobileNumber(mobile);
    if (!mobileResult.valid) next.mobile = mobileResult.message;
    if (!/^[A-Za-z0-9-]{3,32}$/.test(gsm.trim())) next.gsm = 'Enter a valid GSM IMEI number or GSM ID.';
    setErrors(next);
    if (!Object.keys(next).length) onSubmit({mobile: mobileResult.value, gsmNumber: gsm.trim()});
  };
  return <AppScreen><KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <AppBrand subtitle="Securely monitor and manage your GSM machines" />
      <AppCard style={styles.card}>
        <View style={styles.secureRow}><View style={styles.secureIcon}><AppIcon name="shield-lock-outline" size={18} color={colors.primary}/></View><AppText size="xs" weight="bold" color={colors.primary}>SECURE MACHINE ACCESS</AppText></View>
        <AppText size="title" weight="heavy" style={styles.title}>Welcome back</AppText>
        <AppText size="sm" color={colors.textSecondary} style={styles.hint}>Enter your registered mobile number and GSM IMEI to continue.</AppText>
        <AppTextInput label="Mobile number" value={mobile} onChangeText={value => {setMobile(sanitizeMobileNumberInput(value)); setErrors(old => ({...old, mobile: ''}));}} placeholder="10-digit mobile number" keyboardType="number-pad" maxLength={10} error={errors.mobile} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular} style={styles.field}/>
        <AppTextInput label="GSM IMEI number" value={gsm} onChangeText={value => {setGsm(value); setErrors(old => ({...old, gsm: ''}));}} placeholder="Enter GSM IMEI number" autoCapitalize="characters" error={errors.gsm} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular} style={styles.field}/>
        {locationError ? <AppError message={locationError}/> : null}
        {error ? <AppError message={error}/> : null}
        <AppButton title="Sign in securely" loading={busy} disabled={busy} onPress={submit} style={styles.submit}/>
        <View style={styles.footer}><AppText size="sm" color={colors.textSecondary}>New to SNR Motor Control?</AppText><AppButton title="Create an account" variant="outline" onPress={onRegister} disabled={busy} style={styles.register}/></View>
      </AppCard>
      <View style={styles.footnote}><AppIcon name="map-marker-check-outline" size={15} color={colors.textMuted}/><AppText size="xs" color={colors.textMuted}>Location is used only during sign in and registration.</AppText></View>
    </ScrollView>
  </KeyboardAvoidingView></AppScreen>;
};
const styles = StyleSheet.create({
  flex: {flex: 1}, content: {flexGrow: 1, justifyContent: 'center', paddingHorizontal: wp(spacing.xl), paddingVertical: hp(24)},
  card: {borderRadius: wp(20), borderColor: colors.border, elevation: 3}, secureRow: {flexDirection: 'row', alignItems: 'center', gap: wp(8), marginBottom: hp(18)}, secureIcon: {width: wp(32), height: wp(32), borderRadius: wp(10), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  title: {marginBottom: hp(6)}, hint: {marginBottom: hp(22), lineHeight: hp(21)}, field: {marginBottom: hp(16)},
  submit: {marginTop: hp(8), minHeight: hp(52), borderRadius: wp(13)}, footer: {alignItems: 'center', marginTop: hp(20), gap: hp(10)}, register: {width: '100%', minHeight: hp(48), borderRadius: wp(13)}, footnote: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(6), marginTop: hp(18)},
});
export default LoginScreen;
