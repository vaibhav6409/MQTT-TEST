import React from 'react';
import {StyleSheet, View, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AppIcon, AppText, AppLoader} from '../components/common';
import {colors} from '../theme';
import {hp, wp} from '../utils/responsive';

const SplashScreen = ({message = 'Starting application'}) => (
  <SafeAreaView style={styles.container}><StatusBar barStyle="light-content" backgroundColor="#123B5D"/>
    <View style={styles.brandRow}><View style={styles.logo}><AppIcon name="access-point-network" size={36} color={colors.white}/></View><View><AppText size="xl" weight="heavy" color={colors.white}>SNR MOTOR CONTROL</AppText><AppText size="xs" color="#B9CAD8">INDUSTRIAL MONITORING</AppText></View></View>
    <View style={styles.center}><AppText size="display" weight="heavy" color={colors.white} style={styles.title}>Control with clarity.</AppText><AppText size="sm" color="#C7D6E2" style={styles.subtitle}>Securely connecting your machine workspace.</AppText><AppLoader message={message} style={styles.loader}/></View>
    <View style={styles.footer}><AppIcon name="shield-check-outline" size={15} color="#9DBBD0"/><AppText size="xs" color="#C7D6E2">Secure machine access</AppText></View>
  </SafeAreaView>
);
const styles = StyleSheet.create({container: {flex: 1, backgroundColor: '#123B5D', paddingHorizontal: wp(25), paddingTop: hp(35), paddingBottom: hp(28)}, brandRow: {flexDirection: 'row', alignItems: 'center', gap: wp(12)}, logo: {width: wp(54), height: wp(54), borderRadius: wp(16), backgroundColor: '#0D2F4B', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#2D6388'}, center: {flex: 1, justifyContent: 'center'}, title: {letterSpacing: -0.7}, subtitle: {marginTop: hp(7)}, loader: {marginTop: hp(28)}, footer: {flexDirection: 'row', alignItems: 'center', gap: wp(7)}});
export default SplashScreen;
