import React from 'react';
import {act, create} from 'react-test-renderer';
import DashboardScreen from '../src/screens/DashboardScreen';
import * as MQTTRepository from '../src/repositories/MQTTRepository';
import AppButton from '../src/components/common/AppButton';
import AppText from '../src/components/common/AppText';

jest.mock('react-native/Libraries/Modal/Modal', () => {
  const ReactForModal = require('react');
  return {__esModule: true, default: ({visible, children}) => visible ? ReactForModal.createElement(ReactForModal.Fragment, null, children) : null};
});
jest.mock('../src/config/appConfig', () => ({USE_MOCK_DATA: true}));

jest.mock('../src/repositories/MQTTRepository', () => ({
  connect: jest.fn(), disconnect: jest.fn(), subscribe: jest.fn(), publish: jest.fn(),
}));
const session = {
  user: {mobile: '9000000001'},
  machine: {id: 'GSM-1001', gsmNumber: 'GSM-1001', name: 'Test machine'},
  association: {role: 'MAIN', clientIdentity: 'MAIN', permissions: {canRead: false, canCommand: true, canManageMembers: true}},
};
const textContent = node => Array.isArray(node.props.children) ? node.props.children.join('') : String(node.props.children ?? '');

test('motor controls require confirmation, cancellation publishes nothing, and confirmation sends the protocol command', async () => {
  MQTTRepository.connect.mockImplementation(async ({onStatus}) => {onStatus('CONNECTED'); return {success: true, mock: true};});
  MQTTRepository.publish.mockResolvedValue({success: true, mock: true, acknowledgement: {status: 'ACKNOWLEDGED'}});
  let tree;
  await act(async () => {tree = create(<DashboardScreen session={session} onLogout={() => {}} onMembers={() => {}} onMachineDetails={() => {}} onMachineSettings={() => {}} onProfile={() => {}} />);});
  await act(async () => {await Promise.resolve();});
  expect(tree.root.findAllByType(AppButton).some(button => /switch gsm|select gsm/i.test(button.props.title || ''))).toBe(false);
  const onButton = tree.root.findAllByType(AppButton).find(button => button.props.title === 'Motor ON');
  await act(async () => {onButton.props.onPress();});
  expect(tree.root.findAllByType(AppText).some(text => textContent(text).includes('Confirm Motor ON?'))).toBe(true);
  await act(async () => {tree.root.findAllByType(AppButton).find(button => button.props.title === 'Cancel').props.onPress();});
  expect(MQTTRepository.publish).not.toHaveBeenCalled();

  const offButton = tree.root.findAllByType(AppButton).find(button => button.props.title === 'Motor OFF');
  await act(async () => {offButton.props.onPress();});
  await act(async () => {await tree.root.findAllByType(AppButton).find(button => button.props.title === 'Confirm').props.onPress();});
  expect(MQTTRepository.publish).toHaveBeenCalledWith(expect.objectContaining({payload: expect.objectContaining({CmdType: ['MoterCmd', [{ComandType: 'MOTOR_OFF', ComandData: 'offmotor'}]]})}));
  expect(tree.root.findAllByType(AppText).some(text => textContent(text).includes('Demo acknowledgement received'))).toBe(true);
  await act(async () => tree.unmount());
}, 15000);

test('live command displays pending until the protocol success response arrives', async () => {
  let receive;
  MQTTRepository.connect.mockImplementation(async ({onStatus, onMessage}) => {receive = onMessage; onStatus('CONNECTED'); return {success: true};});
  MQTTRepository.publish.mockResolvedValue({success: true, brokerAcknowledged: true, businessAcknowledgementPending: true, mock: false});
  let tree;
  await act(async () => {tree = create(<DashboardScreen session={session} onLogout={() => {}} onMembers={() => {}} onMachineDetails={() => {}} onMachineSettings={() => {}} onProfile={() => {}} />);});
  await act(async () => {await Promise.resolve();});
  await act(async () => {tree.root.findAllByType(AppButton).find(button => button.props.title === 'Motor ON').props.onPress();});
  await act(async () => {await tree.root.findAllByType(AppButton).find(button => button.props.title === 'Confirm').props.onPress();});
  expect(tree.root.findAllByType(AppText).some(text => textContent(text).includes('waiting for a device acknowledgement'))).toBe(true);
  await act(async () => {receive({kind: 'message', data: {Variables: [{ClintResponse: 'CMD PROCESSED OK'}]}});});
  expect(tree.root.findAllByType(AppText).some(text => textContent(text).includes('Device acknowledged the motor command'))).toBe(true);
  await act(async () => tree.unmount());
}, 15000);
