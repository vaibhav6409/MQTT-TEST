import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppError, AppIcon, AppText, AppTextInput} from '../../components/common';
import AppScreen from '../../components/common/AppScreen';
import {colors, typography} from '../../theme';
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
  return <AppScreen style={styles.screen}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroTop}><View style={styles.brandMark}><AppIcon name="access-point-network" size={26} color={colors.white}/></View><View style={styles.brandCopy}><AppText size="lg" weight="heavy" color={colors.white}>SNR MOTOR CONTROL</AppText><AppText size="xs" color="#C8D6F2">INDUSTRIAL MONITORING</AppText></View><View style={styles.secureBadge}><AppIcon name="shield-check" size={14} color="#C8F2DC"/><AppText size="xs" color="#D8F8E7">SECURE</AppText></View></View>
          <AppText size="display" weight="heavy" color={colors.white} style={styles.heroTitle}>Control with clarity.</AppText>
          <AppText size="sm" color="#D4DFF2" style={styles.heroSubtitle}>Your machines, connected and monitored in one place.</AppText>
          <View style={styles.heroRule}/>
          <View style={styles.heroFoot}><AppIcon name="activity" size={16} color="#AFC8FF"/><AppText size="xs" color="#D4DFF2">Real-time GSM machine insights</AppText></View>
        </View>
        <AppCard style={styles.card} contentStyle={styles.cardContent}>
          <View style={styles.cardHeading}><View style={styles.headingCopy}><AppText size="title" weight="heavy">Welcome back</AppText><AppText size="sm" color={colors.textSecondary} style={styles.description}>Sign in to continue to your machine dashboard.</AppText></View><View style={styles.headingIcon}><AppIcon name="login-variant" size={22} color={colors.primary}/></View></View>
          <View style={styles.fieldBlock}><AppTextInput label="Mobile number" value={mobile} onChangeText={value => {setMobile(sanitizeMobileNumberInput(value)); setErrors(old => ({...old, mobile: ''}));}} placeholder="Enter 10-digit mobile number" keyboardType="number-pad" maxLength={10} error={errors.mobile} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular}/></View>
          <View style={styles.fieldBlock}><AppTextInput label="GSM IMEI / Machine ID" value={gsm} onChangeText={value => {setGsm(value); setErrors(old => ({...old, gsm: ''}));}} placeholder="Enter your GSM identifier" autoCapitalize="characters" error={errors.gsm} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular}/></View>
          <View style={styles.locationRow}><View style={[styles.locationDot, {backgroundColor: locationReady ? colors.success : colors.warning}]}/><AppText size="xs" color={colors.textSecondary}>{locationReady ? 'Location ready for secure sign in' : locationError ? 'Location unavailable · will retry when you continue' : 'Getting your current location…'}</AppText></View>
          {error ? <AppError message={error}/> : null}
          <AppButton title="Sign in to dashboard" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="arrow-right-circle-outline" size={19} color={colors.white}/>} style={styles.submit}/>
          <View style={styles.dividerRow}><View style={styles.divider}/><AppText size="xs" color={colors.textMuted}>NEW TO SNR?</AppText><View style={styles.divider}/></View>
          <AppButton title="Create a new account" variant="outline" onPress={onRegister} disabled={busy} icon={<AppIcon name="account-plus-outline" size={18} color={colors.primary}/>} style={styles.register}/>
        </AppCard>
        <View style={styles.footer}><AppIcon name="lock-outline" size={14} color={colors.textMuted}/><AppText size="xs" color={colors.textMuted}>Your connection is protected. Location is used for machine session verification.</AppText></View>
      </ScrollView>
    </KeyboardAvoidingView>
  </AppScreen>;
};
const styles = StyleSheet.create({
  screen: {backgroundColor: colors.background}, flex: {flex: 1}, content: {flexGrow: 1, paddingHorizontal: wp(12), paddingTop: hp(18), paddingBottom: hp(26)},
  hero: {backgroundColor: '#078FE0', borderRadius: wp(14), paddingHorizontal: wp(14), paddingTop: hp(20), paddingBottom: hp(20), overflow: 'hidden', marginBottom: hp(18)},
  heroTop: {flexDirection: 'row', alignItems: 'center'}, brandMark: {width: wp(48), height: wp(48), borderRadius: wp(15), backgroundColor: '#087CC4', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#55B5ED'}, brandCopy: {marginLeft: wp(11), flex: 1, gap: hp(2)}, secureBadge: {flexDirection: 'row', alignItems: 'center', gap: wp(4), borderRadius: wp(12), paddingHorizontal: wp(9), paddingVertical: hp(6), backgroundColor: '#087A9D'},
  heroTitle: {marginTop: hp(24), letterSpacing: -0.7}, heroSubtitle: {marginTop: hp(5), maxWidth: wp(270)}, heroRule: {height: 1, backgroundColor: '#FFFFFF22', marginTop: hp(18), marginBottom: hp(12)}, heroFoot: {flexDirection: 'row', alignItems: 'center', gap: wp(7)},
  card: {borderRadius: wp(12), borderColor: '#E7ECF4', backgroundColor: colors.white, shadowColor: '#078FE0', shadowOpacity: 0.035, shadowRadius: wp(18), shadowOffset: {width: 0, height: hp(8)}, elevation: 5}, cardContent: {paddingHorizontal: wp(12), paddingVertical: hp(21)},
  cardHeading: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp(22)}, headingCopy: {flex: 1}, description: {marginTop: hp(5), maxWidth: wp(245)}, headingIcon: {width: wp(44), height: wp(44), borderRadius: wp(14), backgroundColor: '#E8F4FF', alignItems: 'center', justifyContent: 'center'}, fieldBlock: {marginBottom: hp(17)},
  locationRow: {flexDirection: 'row', alignItems: 'center', gap: wp(8), marginTop: hp(1), marginBottom: hp(17)}, locationDot: {width: wp(7), height: wp(7), borderRadius: wp(4)}, submit: {minHeight: hp(54), borderRadius: wp(13), backgroundColor: colors.primary, borderColor: colors.primary},
  dividerRow: {flexDirection: 'row', alignItems: 'center', gap: wp(10), marginVertical: hp(18)}, divider: {height: 1, flex: 1, backgroundColor: colors.border}, register: {minHeight: hp(50), borderRadius: wp(13), backgroundColor: '#F8FAFF', borderColor: '#D9E4F7'}, footer: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: wp(6), marginTop: hp(18), paddingHorizontal: wp(8)},
});
export default LoginScreen;
