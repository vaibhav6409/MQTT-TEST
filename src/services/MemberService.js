import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {canManageMembers, requirePermission} from '../utils/permissions';
import {validateMobileNumber} from '../utils/mobileNumber';

const authorize = actor =>
  requirePermission(canManageMembers(actor), 'Only the MAIN user can manage members for this GSM.');

export const listMembers = ({gsmId, actor}) => {
  authorize(actor);
  return apiCall(apiEndpoints.machines.members(gsmId));
};

export const addMember = ({gsmId, mobile, actor}) => {
  authorize(actor);
  const result = validateMobileNumber(mobile);
  if (!result.valid) throw new Error(result.message);
  return apiCall(apiEndpoints.machines.members(gsmId), {
    method: 'POST',
    body: {mobile: result.value},
  });
};

export const updateMember = ({memberId, changes, actor}) => {
  authorize(actor);
  const body = {...changes};
  if (Object.prototype.hasOwnProperty.call(body, 'mobile')) {
    const result = validateMobileNumber(body.mobile);
    if (!result.valid) throw new Error(result.message);
    body.mobile = result.value;
  }
  return apiCall(apiEndpoints.members.byId(memberId), {method: 'PUT', body});
};

export const removeMember = ({memberId, actor}) => {
  authorize(actor);
  return apiCall(apiEndpoints.members.byId(memberId), {method: 'DELETE'});
};

export default {listMembers, addMember, updateMember, removeMember};
