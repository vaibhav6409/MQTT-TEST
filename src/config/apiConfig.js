import {APP_ENV} from '../constants/appConfig';

// Set the server URL once here. Every endpoint automatically uses the /api prefix.
const apiHosts = {
  DEV: 'http://38.247.139.152:5263',
  UAT: '',
  PROD: '',
};

const normalizeApiUrl = value => {
  const url = String(value || '').trim().replace(/\/+$/, '');
  if (!url) return '';
  return url.endsWith('/api') ? url : `${url}/api`;
};

export const getApiBaseUrl = (environment = APP_ENV, override) =>
  normalizeApiUrl(override || apiHosts[environment]);

export const API_BASE_URL = getApiBaseUrl(APP_ENV, process.env.APP_API_URL);
export const API_TIMEOUT_MS = 20000;
export const API_ENVIRONMENTS = apiHosts;
