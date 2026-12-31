import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {validateMobileNumber} from '../utils/mobileNumber';

// The current backend requires a password, while the app deliberately keeps
// password entry out of the user flow. Replace this with passwordless auth
// when the backend supports it.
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
  if (!response?.success) throw new Error(response?.message || 'The server could not complete the request.');
  return response.data || {};
};

const normalizeSession = data => {
  if (!data?.token || !data?.refreshToken) {
    throw Object.assign(new Error('The authentication response is missing token details.'), {code: 'AUTH_RESPONSE_INVALID'});
  }
  return {
    accessToken: data.token,
    refreshToken: data.refreshToken,
    userId: data.userId,
    role: data.role,
    expiresAt: data.expiresAt,
    refreshTokenExpiresAt: data.refreshTokenExpiresAt,
  };
};

export const login = async credentials => {
  const payload = buildPayload(credentials);
  const response = await apiCall(apiEndpoints.auth.login, {
    method: 'POST',
    body: {
      loginIdentifier: payload.mobileNumber,
      gsmImeiNumber: payload.gsmImeiNumber,
      Password: payload.Password,
      latitude: payload.latitude,
      longitude: payload.longitude,
      locationAccuracy: payload.locationAccuracy,
      locationCapturedAt: payload.locationCapturedAt,
    },
  });
  return normalizeSession(unwrap(response));
};

export const register = async credentials => {
  const response = await apiCall(apiEndpoints.auth.register, {
    method: 'POST',
    body: buildPayload(credentials),
  });
  // Registration now returns the complete token session; no second login call.
  return normalizeSession(unwrap(response));
};

export const refreshSession = async session => {
  if (!session?.refreshToken) throw new Error('Refresh token is unavailable. Please sign in again.');
  const response = await apiCall(apiEndpoints.auth.refresh, {
    method: 'POST',
    body: {refreshToken: session.refreshToken},
    skipAuth: true,
  });
  const data = unwrap(response);
  return {
    ...normalizeSession(data),
    userId: data.userId || session.userId,
    role: data.role || session.role,
  };
};

export default {login, register, refreshSession};
