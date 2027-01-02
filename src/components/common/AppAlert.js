import React from 'react';
import {Modal, Pressable, StyleSheet, View} from 'react-native';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';
import AppText from './AppText';
import AppButton from './AppButton';
import AppIcon from './AppIcon';

const icons = {
  success: {name: 'check-circle-outline', color: colors.success, background: colors.successBackground},
  error: {name: 'alert-circle-outline', color: colors.error, background: colors.errorBackground},
  warning: {name: 'alert-outline', color: colors.warning, background: colors.warningBackground},
  info: {name: 'information-outline', color: colors.primary, background: colors.primarySoft},
};
const AppAlert = ({visible = false, title, message, type = 'info', confirmText = 'OK', cancelText, onConfirm, onCancel, onDismiss, dismissible = true}) => {
  const palette = icons[type] || icons.info;
  const close = () => onDismiss?.();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismissible ? close : undefined}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} disabled={!dismissible} onPress={close} />
        <View accessibilityRole="alert" accessibilityViewIsModal style={styles.dialog}>
          <View style={[styles.iconWrap, {backgroundColor: palette.background}]}>
            <AppIcon name={palette.name} size={27} color={palette.color} />
          </View>
          {!!title && <AppText size="lg" weight="bold" align="center" style={styles.title}>{title}</AppText>}
          {!!message && <AppText size="xs" color={colors.textSecondary} align="center" style={styles.message}>{message}</AppText>}
          <View style={styles.actions}>
            {!!cancelText && <AppButton title={cancelText} variant="outline" onPress={onCancel || close} style={styles.action} />}
            <AppButton title={confirmText} onPress={onConfirm || close} style={styles.action} />
          </View>
        </View>
      </View>
    </Modal>
  );
};
const styles = StyleSheet.create({
  overlay: {flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: wp(18)},
  dialog: {width: '100%', maxWidth: wp(390), backgroundColor: colors.surface, borderRadius: wp(16), paddingHorizontal: wp(14), paddingTop: hp(20), paddingBottom: hp(16), alignItems: 'center', elevation: 10},
  iconWrap: {width: wp(54), height: wp(54), borderRadius: wp(27), alignItems: 'center', justifyContent: 'center', marginBottom: hp(10)},
  title: {marginBottom: hp(5)}, message: {lineHeight: hp(18), width: '100%', textAlign: 'center'},
  actions: {flexDirection: 'row', width: '100%', gap: wp(9), marginTop: hp(16)}, action: {flex: 1},
});
export default AppAlert;
