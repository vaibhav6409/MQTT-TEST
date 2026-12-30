import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';

const AppCard = ({children, style, contentStyle, ...props}) => (
  <View style={[styles.card, style]} {...props}><View style={[styles.content, contentStyle]}>{children}</View></View>
);
const styles = StyleSheet.create({card: {backgroundColor: colors.surface, borderRadius: wp(12), borderWidth: 1, borderColor: colors.border, elevation: 2, shadowColor: colors.black, shadowOpacity: 0.06, shadowRadius: wp(6), shadowOffset: {width: 0, height: hp(2)}}, content: {padding: wp(spacing.md)}});
export default AppCard;
