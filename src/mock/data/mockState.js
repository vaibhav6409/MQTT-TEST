import {DEFAULT_PERMISSIONS} from '../../constants/permissions';
import {ROLES} from '../../constants/appConstants';

const userMain = {id: 'user-main', mobile: '9000000001', name: 'Aarav Sharma'};
const userSub = {id: 'user-sub', mobile: '9000000002', name: 'Meera Patel'};
export const users = [userMain, userSub];
export const machines = [
  {id: 'GSM-1001', gsmNumber: 'GSM-1001', name: 'North Pump Station', status: 'ONLINE', mainUserId: userMain.id},
  {id: 'GSM-1002', gsmNumber: 'GSM-1002', name: 'East Water Plant', status: 'OFFLINE', mainUserId: userSub.id},
];
export const associations = [
  {userId: userMain.id, gsmId: 'GSM-1001', role: ROLES.MAIN, clientIdentity: 'MAIN', permissions: {...DEFAULT_PERMISSIONS.MAIN}},
  {userId: userMain.id, gsmId: 'GSM-1002', role: ROLES.SUB, clientIdentity: 'SUB1', permissions: {...DEFAULT_PERMISSIONS.SUB}},
  {userId: userSub.id, gsmId: 'GSM-1001', role: ROLES.SUB, clientIdentity: 'SUB1', permissions: {...DEFAULT_PERMISSIONS.SUB}},
  {userId: userSub.id, gsmId: 'GSM-1002', role: ROLES.MAIN, clientIdentity: 'MAIN', permissions: {...DEFAULT_PERMISSIONS.MAIN}},
];
export const memberAssociations = [
  {id: 'member-1', userId: userSub.id, gsmId: 'GSM-1001', clientIdentity: 'SUB1', status: 'ACTIVE', permissions: {...DEFAULT_PERMISSIONS.SUB}},
];
export const telemetry = {label: 'Demonstration telemetry', fields: [{label: 'Controller state', value: 'Running'}, {label: 'Input voltage', value: '230 V'}, {label: 'Last update', value: 'Demo data'}]};
export const faults = [{id: 'fault-demo-1', severity: 'WARNING', message: 'Demonstration fault sample only; this is not a hardware diagnosis.', occurredAt: '2026-01-15T10:30:00.000Z'}];
