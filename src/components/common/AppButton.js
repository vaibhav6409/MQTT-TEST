import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, View} from 'react-native';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import AppText from './AppText';

const variantStyles = {
  primary: {backgroundColor: colors.primary, borderColor: colors.primary, text: colors.white},
  secondary: {backgroundColor: colors.secondary, borderColor: colors.secondary, text: colors.white},
  outline: {backgroundColor: colors.surface, borderColor: colors.border, text: colors.text},
};
const AppButton = ({title, children, onPress, variant = 'primary', disabled = false, loading = false, icon, style, textStyle, accessibilityLabel, ...props}) => {
  const palette = variantStyles[variant] || variantStyles.primary;
  const inactive = disabled || loading;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || title} accessibilityState={{disabled: inactive, busy: loading}} disabled={inactive} onPress={onPress} style={({pressed}) => [styles.button, {backgroundColor: inactive ? colors.disabledBackground : palette.backgroundColor, borderColor: inactive ? colors.disabledBackground : palette.borderColor, opacity: pressed && !inactive ? 0.86 : 1}, style]} {...props}>
      {loading ? <ActivityIndicator color={inactive ? colors.disabled : palette.text} /> : <View style={styles.content}>{icon}<AppText size="md" weight="semiBold" color={inactive ? colors.disabled : palette.text} style={textStyle}>{children || title}</AppText></View>}
    </Pressable>
  );
};
const styles = StyleSheet.create({
  button: {minHeight: hp(48), borderRadius: wp(14), borderWidth: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp(spacing.lg), paddingVertical: hp(10)},
  content: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wp(8)},
});
export default AppButton;
