import React from 'react';
import {StyleSheet, View} from 'react-native';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import AppText from './AppText';

const AppEmptyState = ({title, description, icon, style}) => <View style={[styles.container, style]}>{icon}{title ? <AppText size="lg" weight="bold" color={colors.secondary} align="center">{title}</AppText> : null}{description ? <AppText size="md" color={colors.textSecondary} align="center" style={styles.description}>{description}</AppText> : null}</View>;
const styles = StyleSheet.create({container: {alignItems: 'center', paddingHorizontal: wp(24), paddingTop: hp(48)}, description: {marginTop: hp(8)}});
export default AppEmptyState;
