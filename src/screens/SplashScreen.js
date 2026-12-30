import React from 'react';
import {StyleSheet, View} from 'react-native';
import {AppIcon, AppText, AppLoader} from '../components/common';
import {colors} from '../theme';
import {hp, wp} from '../utils/responsive';

const SplashScreen = ({message = 'Starting application'}) => (
  <View style={styles.container}>
    <View style={styles.logo}><AppIcon name="access-point-network" size={42} color={colors.white}/></View>
    <AppText size="title" weight="heavy">SNR Motor Control</AppText>
    <AppText size="sm" color={colors.textSecondary}>Smart GSM machine monitoring</AppText>
    <AppLoader message={message} style={styles.loader}/>
  </View>
);
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: wp(24)},
  logo: {width: wp(88), height: hp(88), borderRadius: wp(24), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: hp(20)},
  loader: {marginTop: hp(20)},
});
export default SplashScreen;
