import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {canRead, requirePermission} from '../utils/permissions';

export const listForUser = () => apiCall(apiEndpoints.users.machines);

export const getMachine = (gsmId, association) => {
  requirePermission(canRead(association), 'Read permission is required to retrieve machine details.');
  return apiCall(apiEndpoints.machines.byId(gsmId));
};

export const getFaults = (gsmId, association) => {
  requirePermission(canRead(association), 'Read permission is required to retrieve machine faults.');
  return apiCall(apiEndpoints.machines.faults(gsmId));
};

export default {listForUser, getMachine, getFaults};
