import React from 'react';
import {Text} from 'react-native';
import {colors, typography} from '../../theme';
import {normalizeFont} from '../../utils/responsive';

const weights = typography.fontWeight;

const AppText = ({children, size = 'md', weight = 'regular', color = colors.text, align, lineHeight, style, numberOfLines, accessibilityLabel, ...props}) => {
  const family = typography.fontFamily[weight] || typography.fontFamily.regular;
  const fontSize = typography.fontSize[size] || size;
  const defaultLineHeight = typography.lineHeight[size] || fontSize * 1.35;
  return (
    <Text
      accessibilityLabel={accessibilityLabel}
      numberOfLines={numberOfLines}
      style={[{
        color,
        fontFamily: family,
        fontSize: normalizeFont(fontSize),
        fontWeight: weights[weight] || weight,
        lineHeight: normalizeFont(lineHeight || defaultLineHeight),
        textAlign: align,
      }, style]}
      {...props}>
      {children}
    </Text>
  );
};

export default AppText;
