import React from 'react';
import {KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View, Platform} from 'react-native';
import {colors} from '../../theme';
import {hp, wp} from '../../utils/responsive';

const AppModal = ({visible, onClose, children, transparent = true, animationType = 'fade', ...props}) => (
  <Modal visible={visible} transparent={transparent} animationType={animationType} onRequestClose={onClose} {...props}>
    <View accessibilityViewIsModal style={styles.backdrop}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.center}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close dialog" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={styles.dialog}><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>{children}</ScrollView></View>
      </KeyboardAvoidingView>
    </View>
  </Modal>
);
const styles = StyleSheet.create({backdrop: {flex: 1, backgroundColor: colors.overlay, justifyContent: 'center'}, center: {flex: 1, justifyContent: 'center', padding: wp(24)}, dialog: {width: '100%', maxWidth: wp(460), maxHeight: '86%', alignSelf: 'center', backgroundColor: colors.surface, borderRadius: wp(14), padding: wp(20), elevation: 8}, content: {paddingBottom: hp(4)}});
export default AppModal;
