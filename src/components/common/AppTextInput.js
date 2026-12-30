import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { hp, normalizeFont, wp } from '../../utils/responsive';
import AppText from './AppText';

const AppTextInput = ({
  label,
  error,
  style,
  inputStyle,
  accessibilityLabel,
  onFocus,
  onBlur,
  maxLength,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.wrap, style]}>
      {label ? (
        <AppText size="sm" weight="medium" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        accessibilityLabel={accessibilityLabel || label || props.placeholder}
        accessibilityState={{ disabled: props.editable === false }}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        underlineColorAndroid="transparent"
        {...props}
        onFocus={event => {
          setFocused(true);
          onFocus?.(event);
        }}
        maxLength={maxLength||null}
        onBlur={event => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          focused ? styles.focused : null,
          inputStyle,
          error ? styles.invalid : null,
        ]}
      />
      {error ? (
        <AppText size="sm" color={colors.error} style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  label: { marginBottom: hp(6) },
  input: {
    minHeight: hp(48),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: wp(9),
    paddingHorizontal: wp(spacing.md),
    paddingVertical: hp(10),
    fontFamily: typography.fontFamily.regular,
    fontWeight: typography.fontWeight.regular,
    fontSize: normalizeFont(typography.fontSize.md),
  },
  focused: { borderColor: colors.primary, borderWidth: 1.5 },
  invalid: { borderColor: colors.error, borderWidth: 1.5 },
  error: { marginTop: hp(4) },
});
export default AppTextInput;
