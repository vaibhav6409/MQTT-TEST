import {APP_ENV} from '../constants/appConfig';

// Override API URLs at build time with APP_API_URL; examples remain placeholders.
const apiBases = {
  DEV: 'https://dev-api.example.com/api/v1',
  UAT: 'https://uat-api.example.com/api/v1',
  PROD: 'https://api.example.com/api/v1',
};

export const getApiBaseUrl = (environment = APP_ENV, override) => override || apiBases[environment] || apiBases.DEV;
export const API_BASE_URL = getApiBaseUrl(APP_ENV, process.env.APP_API_URL);
export const API_TIMEOUT_MS = 15000;
export const API_ENVIRONMENTS = apiBases;
