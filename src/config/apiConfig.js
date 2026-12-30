import {APP_ENV} from '../constants/appConfig';
const apiBases = {DEV: '', UAT: '', PROD: ''};
export const getApiBaseUrl = (environment = APP_ENV, override) => String(override || apiBases[environment] || '').replace(/\/+$/, '');
export const API_BASE_URL = getApiBaseUrl(APP_ENV, process.env.APP_API_URL);
export const API_TIMEOUT_MS = 15000;
export const API_ENVIRONMENTS = apiBases;
