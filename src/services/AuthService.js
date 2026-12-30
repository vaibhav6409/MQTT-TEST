import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {validateMobileNumber} from '../utils/mobileNumber';

const validate = ({mobile, gsmNumber, location}) => {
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
    latitude: location.latitude,
    longitude: location.longitude,
    locationAccuracy: location.accuracy ?? null,
    locationCapturedAt: location.capturedAt || new Date().toISOString(),
  };
};

const saveAuthSession = result => {
  const data = result?.data || result;
  if (!data?.user || !data?.machine || !data?.association || !data?.accessToken) {
    throw Object.assign(new Error('The authentication API response is missing required session data.'), {code: 'AUTH_RESPONSE_INVALID', data: result});
  }
  return {...result, data};
};

export const login = async credentials =>
  saveAuthSession(await apiCall(apiEndpoints.auth.login, {method: 'POST', body: validate(credentials)}));

export const register = async credentials =>
  saveAuthSession(await apiCall(apiEndpoints.auth.register, {method: 'POST', body: validate(credentials)}));

export const refreshSession = session =>
  apiCall(apiEndpoints.auth.refresh, {method: 'POST', body: {refreshToken: session?.refreshToken}});

export const logout = session =>
  apiCall(apiEndpoints.auth.logout, {method: 'POST', body: {refreshToken: session?.refreshToken}});

export default {login, register, refreshSession, logout};
