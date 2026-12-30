import React from 'react';
import {act, create} from 'react-test-renderer';
import useAuth from '../src/hooks/useAuth';
import {readSession} from '../src/services/secureSessionService';
import {getItem, setItem} from '../src/services/storageService';
import {STORAGE_KEYS} from '../src/constants/storageKeys';
import {login} from '../src/repositories/AuthRepository';
import ProfileScreen from '../src/screens/Profile/ProfileScreen';
import AppButton from '../src/components/common/AppButton';
import AppText from '../src/components/common/AppText';
import AppTextInput from '../src/components/common/AppTextInput';
import typography from '../src/theme/typography';
import {StyleSheet, Text, TextInput} from 'react-native';

let auth;
const AuthHarness = () => {auth = useAuth(); return null;};

test('logout clears the session and selected GSM, then the same mobile can log in to another GSM', async () => {
  let renderer;
  await act(async () => {renderer = create(<AuthHarness />);});
  await act(async () => {await auth.signIn({mobile: '9000000001', gsmNumber: 'GSM-1001'});});
  expect(auth.session.association.role).toBe('MAIN');
  await setItem(STORAGE_KEYS.selectedGsm, 'GSM-1001');
  await act(async () => {await auth.signOut();});
  expect(auth.session).toBeNull();
  expect(await readSession()).toBeNull();
  expect(await getItem(STORAGE_KEYS.selectedGsm)).toBeNull();

  await act(async () => {await auth.signIn({mobile: '9000000001', gsmNumber: 'GSM-1002'});});
  expect(auth.session.machine.gsmNumber).toBe('GSM-1002');
  expect(auth.session.association.role).toBe('SUB');
  expect(auth.session.machines).toHaveLength(2);
  await act(async () => renderer.unmount());
}, 15000);

test('profile shows linked GSMs without a device switch action', async () => {
  const result = await login({mobile: '9000000001', gsmNumber: 'GSM-1001'});
  let tree;
  await act(async () => {tree = create(<ProfileScreen session={result.data} onBack={() => {}} />);});
  expect(tree.root.findAllByType(AppButton).some(button => /switch|select gsm/i.test(button.props.title || ''))).toBe(false);
  expect(tree.root.findAllByType(AppText).some(node => String(node.props.children).includes('sign out and sign in again'))).toBe(true);
  await act(async () => tree.unmount());
});

test('shared text and input components use centralized font families and weights', () => {
  let text;
  let input;
  act(() => {text = create(<AppText weight="semiBold">Shared text</AppText>);});
  expect(StyleSheet.flatten(text.root.findByType(Text).props.style)).toMatchObject({fontFamily: typography.fontFamily.semiBold, fontWeight: typography.fontWeight.semiBold});
  act(() => {input = create(<AppTextInput label="Mobile number" value="9876543210" onChangeText={() => {}} keyboardType="number-pad" />);});
  expect(StyleSheet.flatten(input.root.findByType(TextInput).props.style)).toMatchObject({fontFamily: typography.fontFamily.regular, fontWeight: typography.fontWeight.regular});
  act(() => {text.unmount(); input.unmount();});
});
