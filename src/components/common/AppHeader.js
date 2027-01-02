import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import AppText from './AppText';
import AppIcon from './AppIcon';

const AppHeader = ({title, subtitle, onBack, right, style}) => (
  <View style={[styles.container, style]}>
    {onBack ? <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8} onPress={onBack} style={styles.back}><AppIcon name="arrow-left" size={20} color={colors.text} /></Pressable> : null}
    <View style={styles.titles}><AppText size="lg" weight="semiBold">{title}</AppText>{subtitle ? <AppText size="xs" color={colors.textSecondary} style={styles.subtitle}>{subtitle}</AppText> : null}</View>
    {right || <View style={styles.rightSpacer} />}
  </View>
);

const styles = StyleSheet.create({
  container: {minHeight: hp(54), flexDirection: 'row', alignItems: 'center', marginBottom: hp(spacing.md), gap: wp(spacing.sm)},
  back: {width: wp(42), height: wp(42), borderRadius: wp(21), backgroundColor: '#F1F3F5', justifyContent: 'center', alignItems: 'center'},
  titles: {flex: 1}, subtitle: {marginTop: hp(3)}, rightSpacer: {width: wp(12)},
});
export default AppHeader;
