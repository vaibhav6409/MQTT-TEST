import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {validateMobileNumber} from '../utils/mobileNumber';
import {DEFAULT_PASSWORD} from './AuthService';
const unwrap = response => {
  if (response?.success === false) throw new Error(response.message || 'Request failed.');
  return response?.data ?? response;
};
const authorizeMain = actor => {
  const role = String(actor?.role || '').toUpperCase();
  if (!['MAIN','MQTT USER','MQTTUSER'].includes(role)) throw Object.assign(new Error('Only the MAIN user can manage SUB users.'),{code:'FORBIDDEN'});
};
export const listMembers = async ({gsmNumber,actor}) => {
  authorizeMain(actor);
  const data = unwrap(await apiCall(apiEndpoints.gsmUsers.list(gsmNumber)));
  if (Array.isArray(data)) return data;
  return data?.items || data?.users || data?.subUsers || [];
};
export const addMember = async ({gsmNumber,mobile,password,confirmPassword,canRead=true,canPublish=false,actor}) => {
  authorizeMain(actor);
  const checked = validateMobileNumber(mobile);
  if (!checked.valid) throw new Error(checked.message);
  const finalPassword=password||DEFAULT_PASSWORD;
  const body = {gsmNumber,mobileNumber:checked.value,password:finalPassword,confirmPassword:confirmPassword||finalPassword,canRead,canPublish};
  return unwrap(await apiCall(apiEndpoints.gsmUsers.add,{method:'POST',body}));
};
export const updateMember = async ({gsmNumber,mobileNumber,canRead,canPublish,actor}) => {
  authorizeMain(actor);
  const checked = validateMobileNumber(mobileNumber);
  if (!checked.valid) throw new Error(checked.message);
  return unwrap(await apiCall(apiEndpoints.gsmUsers.update,{method:'PUT',body:{gsmNumber,mobileNumber:checked.value,canRead:Boolean(canRead),canPublish:Boolean(canPublish)}}));
};
export const removeMember = async ({gsmNumber,mobileNumber,actor}) => {
  authorizeMain(actor);
  const checked = validateMobileNumber(mobileNumber);
  if (!checked.valid) throw new Error(checked.message);
  return unwrap(await apiCall(apiEndpoints.gsmUsers.remove,{method:'DELETE',body:{gsmNumber,mobileNumber:checked.value}}));
};
export default {listMembers,addMember,updateMember,removeMember};
