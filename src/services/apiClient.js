import {API_BASE_URL, API_TIMEOUT_MS} from '../config/apiConfig';
import {readSession} from './secureSessionService';

export class ApiError extends Error {
  constructor(status, code, message, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

const statusMessages = {
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested item could not be found.',
  422: 'Please check the information and try again.',
  429: 'Too many requests. Please wait and try again.',
  500: 'The server encountered an error. Please try again later.',
};

let unauthorizedHandler;
export const setUnauthorizedHandler = handler => { unauthorizedHandler = handler; };

export const createApiClient = ({baseUrl = API_BASE_URL, getToken = async () => null, fetchImpl = fetch, onUnauthorized} = {}) => ({
  async request(path, {method = 'GET', body, headers = {}, signal, skipAuth = false} = {}) {
    if (!baseUrl) throw new ApiError(0, 'API_BASE_URL_MISSING', 'Configure APP_API_URL before using the live API.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
    const abortRequest = () => controller.abort();
    if (signal?.aborted) controller.abort();
    else signal?.addEventListener('abort', abortRequest, {once: true});
    const requestId = `mobile-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    console.log(`URL:::::::${baseUrl}${path}${JSON.stringify(body)}`);
    try {
      const token = skipAuth ? null : await getToken();
      const response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Request-Id': requestId,
          ...(token ? {Authorization: `Bearer ${token}`} : {}),
          ...headers,
        },
        ...(body === undefined ? {} : {body: JSON.stringify(body)}),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      console.log("data::::::",data);
      if (!response.ok) {
        if (response.status === 401) await (onUnauthorized || unauthorizedHandler)?.();
        throw new ApiError(response.status, data?.code || 'HTTP_ERROR', data?.message || statusMessages[response.status] || 'The request failed.', data);
      }
      return data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error?.name === 'AbortError') throw new ApiError(0, 'TIMEOUT', 'The request timed out. Please try again.');
      throw new ApiError(0, 'NETWORK_ERROR', 'Unable to connect. Check your network and try again.');
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', abortRequest);
    }
  },
});

const apiClient = createApiClient({getToken: async () => (await readSession())?.accessToken || null});
export default apiClient;
