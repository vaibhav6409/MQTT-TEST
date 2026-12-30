import {USE_MOCK_DATA} from '../config/appConfig';
import apiClient from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import * as Mock from '../repositories/MachineRepository';
import {canRead, requirePermission} from '../utils/permissions';

export const listForUser = userId => USE_MOCK_DATA ? Mock.listForUser(userId) : apiClient.request(apiEndpoints.users.machines);
export const getMachine = (gsmId, association) => {
  requirePermission(canRead(association), 'Read permission is required to retrieve machine telemetry.');
  return USE_MOCK_DATA ? Mock.getMachine({gsmId, association}) : apiClient.request(apiEndpoints.machines.byId(gsmId));
};
export const getFaults = (gsmId, association) => {
  requirePermission(canRead(association), 'Read permission is required to retrieve machine faults.');
  return USE_MOCK_DATA ? Mock.getFaults({gsmId, association}) : apiClient.request(apiEndpoints.machines.faults(gsmId));
};
export default {listForUser, getMachine, getFaults};
