import React from 'react';
import {StyleSheet, View} from 'react-native';
import AppIcon from './AppIcon';
import AppText from './AppText';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';

const AppBrand = ({subtitle = 'Monitor and manage your machine'}) => <View style={styles.wrap}>
  <View style={styles.icon}><AppIcon name="access-point-network" size={30} color={colors.white}/></View>
  <AppText size="display" weight="heavy">SNR Motor Control</AppText>
  <AppText size="sm" color={colors.textSecondary}>{subtitle}</AppText>
</View>;
const styles = StyleSheet.create({wrap: {alignItems: 'center', marginBottom: hp(26), gap: hp(6)}, icon: {width: wp(62), height: hp(62), borderRadius: wp(18), backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: hp(8)}});
export default AppBrand;
