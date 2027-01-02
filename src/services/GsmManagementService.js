import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';

const unwrap = response => {
  if (response?.success === false) throw new Error(response.message || 'Request failed.');
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.devices)) return data.devices;
  if (Array.isArray(data?.gsmList)) return data.gsmList;
  if (Array.isArray(data?.data)) return data.data;
  return data;
};
export const listGsmDevices = async () => unwrap(await apiCall(apiEndpoints.gsm.list));
export const addGsmDevice = async gsmNumber => {
  const value = String(gsmNumber || '').trim();
  if (!value) throw new Error('Enter GSM number.');
  return unwrap(await apiCall(apiEndpoints.auth.addGsm, {method:'POST', body:{gsmNumber:value}}));
};
export default {listGsmDevices, addGsmDevice};
