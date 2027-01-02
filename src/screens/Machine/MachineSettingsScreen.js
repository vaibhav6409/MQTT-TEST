import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppCard, AppHeader, AppText, AppScreen} from '../../components/common';
import {GSM_SETTING_SECTIONS} from '../../constants/gsmProtocol';
import {colors, spacing} from '../../theme';
import {hp, wp} from '../../utils/responsive';

const MachineSettingsScreen = ({session, onBack}) => <AppScreen style={styles.flex}><View style={styles.flex}>
  <AppHeader title="Machine settings" subtitle={`${session.machine.gsmNumber} · protocol fields`} onBack={onBack} />
  <ScrollView contentContainerStyle={styles.content}>
    <AppCard style={styles.notice}><AppText size="sm" weight="bold">Settings are not available yet</AppText><AppText size="xs" color={colors.textSecondary}>The GSM protocol lists these setting identifiers but does not define a confirmed settings read/write exchange. Values and controls will appear after the API and device teams confirm that contract.</AppText></AppCard>
    {GSM_SETTING_SECTIONS.map(section => <AppCard key={section.title} style={styles.card}><AppText size="md" weight="heavy">{section.title}</AppText>{section.fields.map(field => <View key={field} style={styles.field}><AppText size="xs" color={colors.textSecondary}>{field}</AppText><AppText size="xs" color={colors.textMuted}>Awaiting device settings data</AppText></View>)}</AppCard>)}
  </ScrollView>
</View></AppScreen>;

const styles = StyleSheet.create({flex: {flex: 1}, content: {paddingHorizontal: wp(spacing.lg), paddingBottom: hp(24)}, notice: {marginBottom: hp(12), gap: hp(6)}, card: {marginBottom: hp(10)}, field: {borderTopWidth: 1, borderTopColor: colors.border, marginTop: hp(8), paddingTop: hp(8), gap: hp(3)}});
export default MachineSettingsScreen;
