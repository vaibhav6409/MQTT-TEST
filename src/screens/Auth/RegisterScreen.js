import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet, View} from 'react-native';
import {AppButton, AppCard, AppError, AppIcon, AppText, AppTextInput} from '../../components/common';
import AppScreen from '../../components/common/AppScreen';
import {colors} from '../../theme';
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
  return (
    <AppScreen style={styles.screen} statusBarStyle="dark-content">
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <View style={styles.container}>
          <View style={styles.topRow}>
            <AppButton title="Back" variant="outline" onPress={onBack} disabled={busy} icon={<AppIcon name="arrow-left" size={17} color={colors.primary} />} style={styles.back} />
            <View style={styles.brandMini}><AppIcon name="access-point-network" size={20} color={colors.primary} /><AppText size="sm" weight="bold">SNR MOTOR CONTROL</AppText></View>
          </View>
          <View style={styles.intro}>
            <AppText size="display" weight="heavy">Get connected.</AppText>
            <AppText size="sm" color={colors.textSecondary} style={styles.tagline}>Create access for your GSM machine.</AppText>
          </View>
          <AppCard style={styles.card} contentStyle={styles.cardContent}>
            <View style={styles.cardTitleRow}>
              <View style={styles.cardTitleCopy}>
                <AppText size="title" weight="heavy">Create account</AppText>
                <AppText size="xs" color={colors.textSecondary} style={styles.helper}>Use your mobile number and machine ID.</AppText>
              </View>
              <View style={styles.cardIcon}><AppIcon name="account-plus-outline" size={22} color={colors.primary} /></View>
            </View>
            <View style={styles.field}>
              <AppTextInput label="Mobile number" value={mobile} onChangeText={v => {setMobile(sanitizeMobileNumberInput(v)); setErrors(p => ({...p, mobile: ''}));}} placeholder="10-digit mobile number" keyboardType="number-pad" maxLength={10} error={errors.mobile} editable={!busy} returnKeyType="next" />
            </View>
            <View style={styles.field}>
              <AppTextInput label="GSM IMEI / Machine ID" value={gsm} onChangeText={v => {setGsm(v); setErrors(p => ({...p, gsm: ''}));}} placeholder="Enter GSM identifier" autoCapitalize="characters" error={errors.gsm} editable={!busy} returnKeyType="done" onSubmitEditing={submit} />
            </View>
            <View style={styles.locationPanel}>
              <View style={styles.locationIcon}><AppIcon name="map-marker-check-outline" size={18} color={colors.primary} /></View>
              <View style={styles.locationCopy}>
                <AppText size="sm" weight="semiBold">Device location</AppText>
                <AppText size="xs" color={colors.textSecondary}>{locationReady ? 'Location ready for registration' : locationError ? 'Will retry when you continue' : 'Getting current location…'}</AppText>
              </View>
              <View style={[styles.locationBadge, {backgroundColor: locationReady ? colors.successBackground : colors.warningBackground}]}>
                <AppText size="xs" weight="bold" color={locationReady ? colors.success : colors.warning}>{locationReady ? 'READY' : 'WAIT'}</AppText>
              </View>
            </View>
            {error ? <AppError message={error} /> : null}
            <AppButton title="Create account" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="arrow-right" size={18} color={colors.white} />} style={styles.primaryButton} />
            <AppText size="xs" color={colors.textMuted} style={styles.note}>A secure session will be created after successful registration.</AppText>
          </AppCard>
          <View style={styles.footer}>
            <AppIcon name="shield-check-outline" size={14} color={colors.textMuted} />
            <AppText size="xs" color={colors.textSecondary}>Your machine access is protected</AppText>
          </View>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
};
const styles = StyleSheet.create({
  screen: {backgroundColor: colors.background}, flex: {flex: 1},
  container: {flex: 1, paddingHorizontal: wp(18), paddingTop: hp(18), paddingBottom: hp(14), justifyContent: 'space-between'},
  topRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  back: {minHeight: hp(38), paddingHorizontal: wp(12), borderRadius: wp(8)},
  brandMini: {flexDirection: 'row', alignItems: 'center', gap: wp(7)},
  intro: {marginTop: hp(15), marginBottom: hp(14)}, tagline: {marginTop: hp(5)},
  card: {borderRadius: wp(12), borderColor: colors.border, backgroundColor: colors.surface, shadowColor: '#172B3A', shadowOpacity: 0.05, shadowRadius: wp(12), shadowOffset: {width: 0, height: hp(4)}, elevation: 2},
  cardContent: {paddingHorizontal: wp(15), paddingVertical: hp(18)},
  cardTitleRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: hp(18)},
  cardTitleCopy: {flex: 1}, helper: {marginTop: hp(4)},
  cardIcon: {width: wp(42), height: wp(42), borderRadius: wp(10), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  field: {marginBottom: hp(13)},
  locationPanel: {flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border, borderRadius: wp(9), padding: wp(10), gap: wp(8), marginBottom: hp(14)},
  locationIcon: {width: wp(34), height: wp(34), borderRadius: wp(8), backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  locationCopy: {flex: 1, gap: hp(2)}, locationBadge: {borderRadius: wp(10), paddingHorizontal: wp(7), paddingVertical: hp(5)},
  primaryButton: {minHeight: hp(49), borderRadius: wp(9), backgroundColor: colors.primary, borderColor: colors.primary},
  note: {textAlign: 'center', marginTop: hp(11)},
  footer: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(6), marginTop: hp(12)},
});
export default RegisterScreen;
