import * as AuthService from '../src/services/AuthService';

jest.mock('../src/common/api', () => ({apiCall: jest.fn()}));
import {apiCall} from '../src/common/api';

const location = {latitude: 16.8444843, longitude: 74.6094439, accuracy: 100, capturedAt: '2026-12-30T10:34:07.539Z'};
const valid = {mobile: '9876543210', gsmNumber: '866224080329922', location};
const tokenData = {
  token: 'access-token',
  refreshToken: 'refresh-token',
  userId: 'user-123',
  role: 'MQTT User',
  expiresAt: '2026-12-31T16:39:10.7427261+05:30',
  refreshTokenExpiresAt: '2027-01-07T15:39:10.7427261+05:30',
};

beforeEach(() => jest.clearAllMocks());

test('login sends the backend loginIdentifier contract and normalizes token response', async () => {
  apiCall.mockResolvedValue({success: true, message: 'Login successful.', data: tokenData});
  const session = await AuthService.login(valid);
  expect(apiCall).toHaveBeenCalledWith('/auth/login', expect.objectContaining({
    method: 'POST',
    body: expect.objectContaining({
      loginIdentifier: '9876543210',
      gsmImeiNumber: '866224080329922',
      Password: 'Mqtt@123',
      latitude: 16.8444843,
      longitude: 74.6094439,
      locationAccuracy: 100,
      locationCapturedAt: location.capturedAt,
    }),
  }));
  expect(apiCall.mock.calls[0][1].body).not.toHaveProperty('mobileNumber');
  expect(session).toMatchObject({accessToken: 'access-token', refreshToken: 'refresh-token', userId: 'user-123', role: 'MQTT User'});
});

test('registration sends the documented payload and uses returned tokens without another login call', async () => {
  apiCall.mockResolvedValue({success: true, message: 'Registration successful.', data: tokenData});
  const session = await AuthService.register(valid);
  expect(apiCall).toHaveBeenCalledTimes(1);
  expect(apiCall).toHaveBeenCalledWith('/auth/register', expect.objectContaining({
    method: 'POST',
    body: expect.objectContaining({
      mobileNumber: '9876543210',
      gsmImeiNumber: '866224080329922',
      Password: 'Mqtt@123',
      latitude: 16.8444843,
      longitude: 74.6094439,
      locationAccuracy: 100,
      locationCapturedAt: location.capturedAt,
    }),
  }));
  expect(session).toMatchObject({accessToken: 'access-token', refreshToken: 'refresh-token', userId: 'user-123', role: 'MQTT User'});
});

test('backend registration and login validation messages are surfaced', async () => {
  apiCall.mockResolvedValue({success: false, message: 'GSM already has a MAIN user.', data: null});
  await expect(AuthService.register(valid)).rejects.toThrow('GSM already has a MAIN user.');
  apiCall.mockResolvedValue({success: false, message: 'You are not authorized to access this GSM device.', data: null});
  await expect(AuthService.login(valid)).rejects.toThrow('You are not authorized to access this GSM device.');
});

test('login and registration reject invalid coordinates before network request', async () => {
  await expect(AuthService.login({...valid, location: null})).rejects.toMatchObject({code: 'LOCATION_REQUIRED'});
  await expect(AuthService.register({...valid, location: {latitude: 999, longitude: 0}})).rejects.toMatchObject({code: 'LOCATION_INVALID'});
  expect(apiCall).not.toHaveBeenCalled();
});
