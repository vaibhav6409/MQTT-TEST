import React from 'react';
import {View} from 'react-native';
import {colors} from '../../theme';
import {hp} from '../../utils/responsive';

const AppDivider = ({color = colors.border, style}) => <View accessibilityRole="none" style={[{height: hp(1), backgroundColor: color}, style]} />;
export default AppDivider;
