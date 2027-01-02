import React from 'react';
import {StyleSheet, View, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AppIcon, AppText, AppLoader} from '../components/common';
import {colors} from '../theme';
import {hp, wp} from '../utils/responsive';

const SplashScreen = ({message = 'Starting application'}) => (
  <SafeAreaView style={styles.container}><StatusBar barStyle="dark-content" backgroundColor="#FFFFFF"/>
    <View style={styles.brandRow}><View><AppText size="xl" weight="heavy" color={colors.text}>SNR MOTOR CONTROL</AppText><AppText size="xs" color={colors.textSecondary}>INDUSTRIAL MONITORING</AppText></View></View>
    <View style={styles.center}><AppText size="display" weight="heavy" color={colors.text} style={styles.title}>Control with clarity.</AppText><AppText size="sm" color={colors.textSecondary} style={styles.subtitle}>Securely connecting your machine workspace.</AppText><AppLoader message={message} style={styles.loader}/></View>
    <View style={styles.footer}><AppIcon name="shield-check-outline" size={15} color={colors.textMuted}/><AppText size="xs" color={colors.textSecondary}>Secure machine access</AppText></View>
  </SafeAreaView>
);
const styles = StyleSheet.create({container: {flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: wp(25), paddingTop: hp(35), paddingBottom: hp(28)}, brandRow: {flexDirection: 'row', alignItems: 'center'}, center: {flex: 1, justifyContent: 'center'}, title: {letterSpacing: -0.7}, subtitle: {marginTop: hp(7)}, loader: {marginTop: hp(28)}, footer: {flexDirection: 'row', alignItems: 'center', gap: wp(7)}});
export default SplashScreen;
