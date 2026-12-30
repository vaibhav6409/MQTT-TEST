import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {validateMobileNumber} from '../utils/mobileNumber';

// Backend currently requires Password although the app intentionally has no password field.
const DEFAULT_PASSWORD = 'Mqtt@123';

const buildPayload = ({mobile, gsmNumber, location}) => {
  const mobileResult = validateMobileNumber(mobile);
  const gsm = String(gsmNumber || '').trim();

  if (!mobileResult.valid) throw new Error(mobileResult.message);
  if (!/^[A-Za-z0-9-]{3,32}$/.test(gsm)) throw new Error('Enter a valid GSM IMEI or GSM ID.');
  if (!location || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) {
    throw Object.assign(new Error('Current location is required. Enable location permission and try again.'), {code: 'LOCATION_REQUIRED'});
  }
  if (location.latitude < -90 || location.latitude > 90 || location.longitude < -180 || location.longitude > 180) {
    throw Object.assign(new Error('The device returned invalid location coordinates.'), {code: 'LOCATION_INVALID'});
  }

  return {
    mobileNumber: mobileResult.value,
    gsmImeiNumber: gsm,
    Password: DEFAULT_PASSWORD,
    latitude: location.latitude,
    longitude: location.longitude,
    locationAccuracy: location.accuracy ?? null,
    locationCapturedAt: location.capturedAt || new Date().toISOString(),
  };
};

const unwrap = response => {
  if (!response?.success) {
    throw new Error(response?.message || 'The server could not complete the request.');
  }
  return response.data || {};
};

const normalizeSession = (data, previous = {}) => {
  if (!data?.token || !data?.refreshToken) {
    throw Object.assign(new Error('The authentication response is missing token details.'), {code: 'AUTH_RESPONSE_INVALID'});
  }
  return {
    accessToken: data.token,
    refreshToken: data.refreshToken,
    userId: data.userId || previous.userId,
    role: data.role || previous.role,
    expiresAt: data.expiresAt,
    refreshTokenExpiresAt: data.refreshTokenExpiresAt,
  };
};

export const login = async credentials => {
  const response = await apiCall(apiEndpoints.auth.login, {
    method: 'POST',
    body: buildPayload(credentials),
  });
  return normalizeSession(unwrap(response));
};

export const register = async credentials => {
  const payload = buildPayload(credentials);
  const response = await apiCall(apiEndpoints.auth.register, {
    method: 'POST',
    body: payload,
  });
  unwrap(response);

  // Register returns only userId. Sign in immediately to obtain access and refresh tokens.
  const loginResponse = await apiCall(apiEndpoints.auth.login, {
    method: 'POST',
    body: payload,
  });
  return normalizeSession(unwrap(loginResponse));
};

export const refreshSession = async session => {
  if (!session?.refreshToken) throw new Error('Refresh token is unavailable. Please sign in again.');
  const response = await apiCall(apiEndpoints.auth.refresh, {
    method: 'POST',
    body: {refreshToken: session.refreshToken},
    skipAuth: true,
  });
  return normalizeSession(unwrap(response), session);
};

export default {login, register, refreshSession};
