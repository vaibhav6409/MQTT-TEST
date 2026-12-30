import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import AppText from './AppText';

const AppLoader = ({message, color = colors.primary, style}) => <View accessibilityRole="progressbar" style={[styles.container, style]}><ActivityIndicator size="small" color={color} />{message ? <AppText size="sm" color={colors.textSecondary} style={styles.message}>{message}</AppText> : null}</View>;
const styles = StyleSheet.create({container: {alignItems: 'center', justifyContent: 'center', padding: wp(16)}, message: {marginTop: hp(8)}});
export default AppLoader;
