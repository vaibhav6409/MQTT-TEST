import React from 'react';
import {Text} from 'react-native';
import {colors, typography} from '../../theme';
import {normalizeFont} from '../../utils/responsive';

const AppText = ({children, size = 'md', weight = 'regular', color = colors.text, align, lineHeight, style, numberOfLines, accessibilityLabel, fontSize, fontFamily, ...props}) => {
  const resolvedSize = fontSize ?? typography.fontSize[size] ?? size;
  const resolvedFamily = fontFamily || typography.fontFamily[weight] || typography.fontFamily.regular;
  const resolvedLineHeight = lineHeight || typography.lineHeight[size] || Number(resolvedSize) * 1.35;
  return <Text accessibilityLabel={accessibilityLabel} numberOfLines={numberOfLines}
    style={[{color, fontFamily: resolvedFamily, fontSize: normalizeFont(resolvedSize), fontWeight: typography.fontWeight[weight] || weight, lineHeight: normalizeFont(resolvedLineHeight), textAlign: align}, style]} {...props}>
    {children}
  </Text>;
};
export default AppText;
