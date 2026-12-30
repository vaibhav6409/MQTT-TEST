import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import AppText from './AppText';
import AppIcon from './AppIcon';

const AppError = ({message, style}) => <View accessibilityRole="alert" style={[styles.box, style]}><AppIcon name="alert-circle-outline" size={18} color={colors.error} /><AppText size="sm" color={colors.error} style={styles.text}>{message}</AppText></View>;
const styles = StyleSheet.create({box: {flexDirection: 'row', alignItems: 'center', backgroundColor: colors.errorBackground, borderRadius: wp(9), padding: wp(10), gap: wp(8), marginBottom: hp(10)}, text: {flex: 1}});
export default AppError;
