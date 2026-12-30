import * as AuthService from '../src/services/AuthService';

jest.mock('../src/config/appConfig', () => ({USE_MOCK_DATA: false}));
jest.mock('../src/services/apiClient', () => ({__esModule: true, default: {request: jest.fn()}}));
jest.mock('../src/repositories/AuthRepository', () => ({login: jest.fn(), register: jest.fn()}));

import apiClient from '../src/services/apiClient';

const location = {latitude: 18.5204, longitude: 73.8567, accuracy: 12, capturedAt: '2026-12-30T07:30:00.000Z'};
const valid = {mobile: '9876543210', gsmNumber: '866224080329922', location};

beforeEach(() => jest.clearAllMocks());

test('login sends mobile, GSM IMEI and current coordinates without password', async () => {
  apiClient.request.mockResolvedValue({data:{user:{id:'u1'},machine:{id:'m1'},association:{role:'MAIN'},accessToken:'token'}});
  await AuthService.login(valid);
  expect(apiClient.request).toHaveBeenCalledWith('/auth/login', expect.objectContaining({
    method:'POST',
    body:expect.objectContaining({
      mobileNumber:'9876543210',
      gsmImeiNumber:'866224080329922',
      latitude:18.5204,
      longitude:73.8567,
      locationAccuracy:12,
      locationCapturedAt:location.capturedAt,
    }),
  }));
  expect(apiClient.request.mock.calls[0][1].body).not.toHaveProperty('password');
});

test('registration sends the same GSM identity and coordinate contract', async () => {
  apiClient.request.mockResolvedValue({data:{user:{id:'u1'},machine:{id:'m1'},association:{role:'MAIN'},accessToken:'token'}});
  await AuthService.register(valid);
  expect(apiClient.request.mock.calls[0][1].body).toMatchObject({mobileNumber:'9876543210',gsmImeiNumber:'866224080329922',latitude:18.5204,longitude:73.8567});
});

test('login and registration reject absent or invalid coordinates before network request', async () => {
  await expect(AuthService.login({...valid,location:null})).rejects.toMatchObject({code:'LOCATION_REQUIRED'});
  await expect(AuthService.register({...valid,location:{latitude:999,longitude:0}})).rejects.toMatchObject({code:'LOCATION_INVALID'});
  expect(apiClient.request).not.toHaveBeenCalled();
});
