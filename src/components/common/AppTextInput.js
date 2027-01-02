import React, {useState} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {colors, spacing, typography} from '../../theme';
import {hp, normalizeFont, wp} from '../../utils/responsive';
import AppText from './AppText';

const AppTextInput = ({label, error, style, inputStyle, accessibilityLabel, onFocus, onBlur, maxLength, fontSize = typography.fontSize.md, fontFamily = typography.fontFamily.regular, ...props}) => {
  const [focused, setFocused] = useState(false);
  return <View style={[styles.wrap, style]}>
    {label ? <AppText size="sm" weight="semiBold" style={styles.label}>{label}</AppText> : null}
    <TextInput accessibilityLabel={accessibilityLabel || label || props.placeholder} accessibilityState={{disabled: props.editable === false}} placeholderTextColor={colors.textMuted} selectionColor={colors.primary} underlineColorAndroid="transparent" {...props}
      onFocus={event => {setFocused(true); onFocus?.(event);}} onBlur={event => {setFocused(false); onBlur?.(event);}} maxLength={maxLength ?? undefined}
      style={[styles.input, {fontSize: normalizeFont(fontSize), fontFamily}, focused ? styles.focused : null, inputStyle, error ? styles.invalid : null]} />
    {error ? <AppText size="sm" color={colors.error} style={styles.error}>{error}</AppText> : null}
  </View>;
};
const styles = StyleSheet.create({
  wrap: {width: '100%'}, label: {marginBottom: hp(7), color: colors.text},
  input: {minHeight: hp(52), borderWidth: 1, borderColor: '#D9DEE5', backgroundColor: colors.white, color: colors.text, borderRadius: wp(14), paddingHorizontal: wp(15), paddingVertical: hp(12), fontWeight: typography.fontWeight.regular},
  focused: {borderColor: colors.primary, backgroundColor: colors.white, borderWidth: 1.5, shadowColor: colors.primary, shadowOpacity: 0.10, shadowRadius: wp(5), shadowOffset: {width: 0, height: 1}, elevation: 1},
  invalid: {borderColor: colors.error, borderWidth: 1.5}, error: {marginTop: hp(5)},
});
export default AppTextInput;
