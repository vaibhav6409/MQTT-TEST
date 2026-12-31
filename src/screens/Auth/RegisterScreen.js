import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppError, AppIcon, AppText, AppTextInput} from '../../components/common';
import AppScreen from '../../components/common/AppScreen';
import {colors, typography} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import {sanitizeMobileNumberInput, validateMobileNumber} from '../../utils/mobileNumber';

const RegisterScreen = ({onSubmit, onBack, busy, error, locationReady, locationError}) => {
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
          <View style={styles.heroTop}><View style={styles.brandMark}><AppIcon name="access-point-network" size={26} color={colors.white}/></View><View style={styles.brandCopy}><AppText size="lg" weight="heavy" color={colors.white}>SNR MOTOR CONTROL</AppText><AppText size="xs" color="#C8D6F2">INDUSTRIAL MONITORING</AppText></View><View style={styles.stepBadge}><AppText size="xs" color="#E0EAFF">STEP 01 / 01</AppText></View></View>
          <AppText size="display" weight="heavy" color={colors.white} style={styles.heroTitle}>Get connected.</AppText>
          <AppText size="sm" color="#D4DFF2" style={styles.heroSubtitle}>Create your secure access to the GSM machine.</AppText>
          <View style={styles.heroRule}/><View style={styles.heroFoot}><AppIcon name="shield-check-outline" size={16} color="#AFC8FF"/><AppText size="xs" color="#D4DFF2">Simple setup. Secure access.</AppText></View>
        </View>
        <AppCard style={styles.card} contentStyle={styles.cardContent}>
          <View style={styles.backRow}><AppButton title="Back to sign in" variant="outline" onPress={onBack} disabled={busy} icon={<AppIcon name="arrow-left" size={17} color={colors.primary}/>} style={styles.back}/><View style={styles.headingIcon}><AppIcon name="account-plus-outline" size={22} color={colors.primary}/></View></View>
          <AppText size="title" weight="heavy">Create your account</AppText>
          <AppText size="sm" color={colors.textSecondary} style={styles.description}>Enter the mobile number and GSM identifier provided with your machine.</AppText>
          <View style={styles.fieldBlock}><AppTextInput label="Mobile number" value={mobile} onChangeText={value => {setMobile(sanitizeMobileNumberInput(value)); setErrors(old => ({...old, mobile: ''}));}} placeholder="Enter 10-digit mobile number" keyboardType="number-pad" maxLength={10} error={errors.mobile} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular}/></View>
          <View style={styles.fieldBlock}><AppTextInput label="GSM IMEI / Machine ID" value={gsm} onChangeText={value => {setGsm(value); setErrors(old => ({...old, gsm: ''}));}} placeholder="Enter your GSM identifier" autoCapitalize="characters" error={errors.gsm} editable={!busy} fontSize={typography.fontSize.md} fontFamily={typography.fontFamily.regular}/></View>
          <View style={styles.locationPanel}><View style={styles.locationIcon}><AppIcon name="map-marker-check-outline" size={19} color={colors.primary}/></View><View style={styles.locationCopy}><AppText size="sm" weight="semiBold">Device location</AppText><AppText size="xs" color={colors.textSecondary}>{locationReady ? 'Location is ready and will be attached securely.' : locationError ? 'Location unavailable · we will retry when you continue.' : 'Getting a location fix from your device…'}</AppText></View><View style={[styles.locationStatus, {backgroundColor: locationReady ? '#E9F8EF' : '#FFF5E5'}]}><AppText size="xs" weight="bold" color={locationReady ? colors.success : colors.warning}>{locationReady ? 'READY' : locationError ? 'RETRY' : 'WAIT'}</AppText></View></View>
          {error ? <AppError message={error}/> : null}
          <AppButton title="Create account" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="arrow-right-circle-outline" size={19} color={colors.white}/>} style={styles.submit}/>
          <AppText size="xs" color={colors.textMuted} style={styles.privacy}>By continuing, your location is shared with the server only as part of this registration request.</AppText>
        </AppCard>
      </ScrollView>
    </KeyboardAvoidingView>
  </AppScreen>;
};
const styles = StyleSheet.create({
  screen: {backgroundColor: colors.background}, flex: {flex: 1}, content: {flexGrow: 1, paddingHorizontal: wp(12), paddingTop: hp(18), paddingBottom: hp(26)},
  hero: {backgroundColor: '#078FE0', borderRadius: wp(14), paddingHorizontal: wp(14), paddingTop: hp(20), paddingBottom: hp(20), marginBottom: hp(18)}, heroTop: {flexDirection: 'row', alignItems: 'center'}, brandMark: {width: wp(48), height: wp(48), borderRadius: wp(15), backgroundColor: '#087CC4', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#55B5ED'}, brandCopy: {marginLeft: wp(11), flex: 1, gap: hp(2)}, stepBadge: {borderRadius: wp(12), paddingHorizontal: wp(9), paddingVertical: hp(7), backgroundColor: '#25436F'}, heroTitle: {marginTop: hp(24), letterSpacing: -0.7}, heroSubtitle: {marginTop: hp(5)}, heroRule: {height: 1, backgroundColor: '#FFFFFF22', marginTop: hp(18), marginBottom: hp(12)}, heroFoot: {flexDirection: 'row', alignItems: 'center', gap: wp(7)},
  card: {borderRadius: wp(12), borderColor: '#E7ECF4', backgroundColor: colors.white, shadowColor: '#078FE0', shadowOpacity: 0.035, shadowRadius: wp(18), shadowOffset: {width: 0, height: hp(8)}, elevation: 5}, cardContent: {paddingHorizontal: wp(12), paddingVertical: hp(21)}, backRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: hp(16)}, back: {minHeight: hp(40), paddingHorizontal: wp(11), borderRadius: wp(11), backgroundColor: '#F8FAFF'}, headingIcon: {width: wp(44), height: wp(44), borderRadius: wp(14), backgroundColor: '#EDF3FF', alignItems: 'center', justifyContent: 'center'}, description: {marginTop: hp(6), marginBottom: hp(22)}, fieldBlock: {marginBottom: hp(17)},
  locationPanel: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F8FD', borderWidth: 1, borderColor: '#E8EEF8', borderRadius: wp(13), padding: wp(12), gap: wp(10), marginBottom: hp(18)}, locationIcon: {width: wp(38), height: wp(38), borderRadius: wp(11), backgroundColor: '#E8F0FF', alignItems: 'center', justifyContent: 'center'}, locationCopy: {flex: 1, gap: hp(2)}, locationStatus: {borderRadius: wp(12), paddingHorizontal: wp(8), paddingVertical: hp(5)}, submit: {minHeight: hp(54), borderRadius: wp(13), backgroundColor: '#2458B8', borderColor: '#2458B8'}, privacy: {textAlign: 'center', lineHeight: hp(17), marginTop: hp(13)},
});
export default RegisterScreen;
