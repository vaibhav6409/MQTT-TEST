import {USE_MOCK_DATA} from '../config/appConfig';
import apiClient from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import * as Mock from '../repositories/PermissionRepository';
import {canManageMembers, requirePermission} from '../utils/permissions';
import {showToast} from '../common/toast';

export const getPermissions = input => {
  requirePermission(canManageMembers(input.actor), 'Only the MAIN user can view member permissions.');
  return USE_MOCK_DATA ? Mock.getPermissions(input) : apiClient.request(apiEndpoints.members.getPermissions(input.memberId));
};
export const updatePermissions = input => {
  requirePermission(canManageMembers(input.actor), 'Only the MAIN user can manage permissions.');
  return Promise.resolve(USE_MOCK_DATA ? Mock.updatePermissions(input) : apiClient.request(apiEndpoints.members.permissions(input.memberId), {method: 'PUT', body: input.permissions})).then(result => {showToast.success('Permissions updated'); return result;});
};
export default {getPermissions, updatePermissions};
