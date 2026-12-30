import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {AppBrand, AppButton, AppCard, AppError, AppText, AppTextInput} from '../../components/common';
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
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <AppBrand/>
      <AppCard>
        <AppText size="xl" weight="heavy" style={styles.title}>Welcome back</AppText>
        <AppText size="sm" color={colors.textSecondary} style={styles.hint}>Sign in with your mobile number and GSM IMEI.</AppText>
        <AppTextInput label="Mobile number" value={mobile} onChangeText={value => {setMobile(sanitizeMobileNumberInput(value)); setErrors(old => ({...old, mobile: ''}));}} placeholder="Enter 10-digit mobile number" keyboardType="number-pad" maxLength={10} error={errors.mobile} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular} style={styles.field}/>
        <AppTextInput label="GSM IMEI number" value={gsm} onChangeText={value => {setGsm(value); setErrors(old => ({...old, gsm: ''}));}} placeholder="Enter GSM IMEI number" autoCapitalize="characters" error={errors.gsm} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular} style={styles.field}/>
        {locationError ? <AppError message={locationError}/> : null}
        {error ? <AppError message={error}/> : null}
        <AppButton title="Sign in" loading={busy} disabled={busy} onPress={submit} style={styles.submit}/>
        <View style={styles.footer}><AppText size="sm" color={colors.textSecondary}>New to SNR Motor Control?</AppText><AppButton title="Create account" variant="outline" onPress={onRegister} disabled={busy} style={styles.register}/></View>
      </AppCard>
    </ScrollView>
  </KeyboardAvoidingView></AppScreen>;
};
const styles = StyleSheet.create({
  flex: {flex: 1}, content: {flexGrow: 1, justifyContent: 'center', paddingHorizontal: wp(spacing.xl), paddingVertical: hp(spacing.xl)},
  title: {marginBottom: hp(4)}, hint: {marginBottom: hp(20)}, field: {marginBottom: hp(14)},
  submit: {marginTop: hp(8)}, footer: {alignItems: 'center', marginTop: hp(18), gap: hp(8)}, register: {width: '100%'},
});
export default LoginScreen;
