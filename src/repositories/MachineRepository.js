import {associations, faults, machines, telemetry} from '../mock/data/mockState';
import {canRead, requirePermission} from '../utils/permissions';

const wrap = data => ({success: true, message: 'Request completed successfully', data, meta: {mock: true}});
export const listForUser = async userId => wrap(associations.filter(item => item.userId === userId).map(item => ({...machines.find(machine => machine.id === item.gsmId), association: item})));
export const getMachine = async ({gsmId, association}) => {
  requirePermission(canRead(association), 'Read permission is required to retrieve machine telemetry.');
  const machine = machines.find(item => item.id === gsmId);
  if (!machine) throw new Error('GSM machine not found.');
  return wrap({...machine, telemetry});
};
export const getFaults = async ({gsmId, association}) => {
  requirePermission(canRead(association), 'Read permission is required to retrieve machine faults.');
  if (!machines.some(machine => machine.id === gsmId)) throw new Error('GSM machine not found.');
  return wrap(faults.filter(fault => fault.gsmId == null || fault.gsmId === gsmId));
};
export default {listForUser, getMachine, getFaults};
