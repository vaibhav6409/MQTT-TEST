import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';

const AppCard = ({children, style, contentStyle, ...props}) => (
  <View style={[styles.card, style]} {...props}><View style={[styles.content, contentStyle]}>{children}</View></View>
);
const styles = StyleSheet.create({
  card: {backgroundColor: colors.surface, borderRadius: wp(16), borderWidth: 1, borderColor: colors.border, elevation: 2, shadowColor: '#0F172A', shadowOpacity: 0.045, shadowRadius: wp(9), shadowOffset: {width: 0, height: hp(3)}},
  content: {padding: wp(spacing.lg)},
});
export default AppCard;
