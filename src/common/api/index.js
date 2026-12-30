import {showToast} from '../toast';
import apiClient, {ApiError, createApiClient, setUnauthorizedHandler} from '../../services/apiClient';

/** Shared API entry point for every feature service. */
export const apiCall = async (path, options = {}) => {
  const {showErrorToast = true, ...requestOptions} = options;
  try {
    return await apiClient.request(path, requestOptions);
  } catch (error) {
    if (showErrorToast) showToast.error(error?.message || 'Unable to complete the request');
    throw error;
  }
};

export {ApiError, createApiClient, setUnauthorizedHandler};
export default {request: apiCall};
