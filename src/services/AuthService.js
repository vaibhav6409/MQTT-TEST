import {USE_MOCK_DATA} from '../config/appConfig';
import apiClient from './apiClient';
import {apiEndpoints} from '../constants/apiEndpoints';
import * as MockAuthRepository from '../repositories/AuthRepository';
import {validateMobileNumber} from '../utils/mobileNumber';

const validate = ({mobile, gsmNumber}) => {
  const mobileValidation = validateMobileNumber(mobile);
  const normalizedGsm = String(gsmNumber || '').trim();
  if (!mobileValidation.valid) throw new Error(mobileValidation.message);
  if (!/^[A-Za-z0-9-]{3,32}$/.test(normalizedGsm)) throw new Error('Enter a valid GSM number.');
  return {mobile: mobileValidation.value, gsmNumber: normalizedGsm};
};

export const login = credentials => {
  const data = validate(credentials);
  return USE_MOCK_DATA ? MockAuthRepository.login(data) : apiClient.request(apiEndpoints.auth.login, {method: 'POST', body: data});
};
export const register = credentials => {
  const data = validate(credentials);
  return USE_MOCK_DATA ? MockAuthRepository.register(data) : apiClient.request(apiEndpoints.auth.register, {method: 'POST', body: data});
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
