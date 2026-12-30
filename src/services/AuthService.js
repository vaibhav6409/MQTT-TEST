import {USE_MOCK_DATA} from '../config/appConfig';
import apiClient from './apiClient';
import {apiEndpoints} from '../constants/apiEndpoints';
import * as MockAuthRepository from '../repositories/AuthRepository';
import {validateMobileNumber} from '../utils/mobileNumber';

const validate = ({mobile, gsmNumber, location}) => {
  const mobileValidation = validateMobileNumber(mobile);
  const normalizedGsm = String(gsmNumber || '').trim();
  if (!mobileValidation.valid) throw new Error(mobileValidation.message);
  if (!/^[A-Za-z0-9-]{3,32}$/.test(normalizedGsm)) throw new Error('Enter a valid GSM IMEI or GSM ID.');
  if (!location || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) throw Object.assign(new Error('Current location is required. Enable location permission and try again.'), {code: 'LOCATION_REQUIRED'});
  if (location.latitude < -90 || location.latitude > 90 || location.longitude < -180 || location.longitude > 180) throw Object.assign(new Error('The device returned invalid location coordinates.'), {code: 'LOCATION_INVALID'});
  return {mobileNumber: mobileValidation.value, gsmImeiNumber: normalizedGsm, latitude: location.latitude, longitude: location.longitude, locationAccuracy: location.accuracy ?? null, locationCapturedAt: location.capturedAt || new Date().toISOString()};
};
const normalizeResponse = result => {
  const data = result?.data || result;
  if (!data?.user || !data?.machine || !data?.association || !data?.accessToken) throw Object.assign(new Error('The server response is incomplete. The API must return user, machine, association, and accessToken.'), {code: 'AUTH_RESPONSE_INVALID', data: result});
  return {...result, data};
};
export const login = async credentials => {
  const data = validate(credentials);
  if (USE_MOCK_DATA) return MockAuthRepository.login({mobile: data.mobileNumber, gsmNumber: data.gsmImeiNumber});
  return normalizeResponse(await apiClient.request(apiEndpoints.auth.login, {method: 'POST', body: data}));
};
export const register = async credentials => {
  const data = validate(credentials);
  if (USE_MOCK_DATA) return MockAuthRepository.register({mobile: data.mobileNumber, gsmNumber: data.gsmImeiNumber});
  return normalizeResponse(await apiClient.request(apiEndpoints.auth.register, {method: 'POST', body: data}));
};
export const refreshSession = async session => {
  if (USE_MOCK_DATA) {
    if (!session?.accessToken || session.accessToken.startsWith('expired')) throw Object.assign(new Error('Session expired. Sign in again.'), {code: 'SESSION_EXPIRED'});
    const previousExpiry = typeof session.expiresAt === 'number' ? session.expiresAt : Date.parse(session.expiresAt);
    const expiresAt = Math.max(Date.now(), Number.isFinite(previousExpiry) ? previousExpiry : Date.now()) + 3600000;
    return {success: true, message: 'Session refreshed', data: {...session, accessToken: `mock-refresh-${Date.now()}`, expiresAt}, meta: {mock: true}};
  }
  return apiClient.request(apiEndpoints.auth.refresh, {method: 'POST', body: {refreshToken: session?.refreshToken}});
};
export const logout = async session => {
  if (USE_MOCK_DATA) return {success: true, message: 'Signed out', data: {}, meta: {mock: true}};
  return apiClient.request(apiEndpoints.auth.logout, {method: 'POST', body: {refreshToken: session?.refreshToken}});
};
export default {login, register, refreshSession, logout};
