import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {colors} from '../../theme';
import {wp} from '../../utils/responsive';

const AppIcon = ({name, size = 20, color = colors.text, style, ...props}) => (
  <MaterialCommunityIcons name={name} size={Math.max(16, Math.min(wp(size), 32))} color={color} style={style} {...props} />
);

export default AppIcon;
