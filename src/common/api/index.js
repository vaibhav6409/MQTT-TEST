import apiClient, {ApiError, createApiClient, setUnauthorizedHandler} from '../../services/apiClient';
import {showToast} from '../toast';

/** Shared API entry point for feature services. */
export const apiCall = (path, options = {}) => {
  const {showErrorToast = false, ...requestOptions} = options;
  return apiClient.request(path, requestOptions).catch(error => {
    if (showErrorToast) showToast.error(error?.message || 'Unable to complete the request');
    throw error;
  });
};
export {ApiError, createApiClient, setUnauthorizedHandler};
export default {request: apiCall};
