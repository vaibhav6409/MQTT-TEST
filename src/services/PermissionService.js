import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {canManageMembers, requirePermission} from '../utils/permissions';

export const getPermissions = ({memberId, actor}) => {
  requirePermission(canManageMembers(actor), 'Only MAIN users can view member permissions.');
  return apiCall(apiEndpoints.members.permissions(memberId));
};

export const updatePermissions = ({memberId, permissions, actor}) => {
  requirePermission(canManageMembers(actor), 'Only MAIN users can manage permissions.');
  return apiCall(apiEndpoints.members.permissions(memberId), {method: 'PUT', body: permissions});
};

export default {getPermissions, updatePermissions};
