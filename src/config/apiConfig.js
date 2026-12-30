import {APP_ENV} from '../constants/appConfig';

// DEV backend supplied by the .NET API team.
// Replace UAT/PROD values when those environments are available.
const apiBases = {
  DEV: 'http://38.247.139.152:5263',
  UAT: '',
  PROD: '',
};

export const getApiBaseUrl = (environment = APP_ENV, override) =>
  String(override || apiBases[environment] || '').replace(/\\/+$/, '');

export const API_BASE_URL = getApiBaseUrl(APP_ENV, process.env.APP_API_URL);
export const API_TIMEOUT_MS = 20000;
export const API_ENVIRONMENTS = apiBases;
