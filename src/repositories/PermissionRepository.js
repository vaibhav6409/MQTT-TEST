import {associations, memberAssociations} from '../mock/data/mockState';
import {canManageMembers, requirePermission} from '../utils/permissions';
import {ROLES} from '../constants/appConstants';

export const updatePermissions = async ({memberId, permissions, actor}) => {
  requirePermission(canManageMembers(actor), 'Only MAIN users can manage permissions.');
  const member = memberAssociations.find(item => item.id === memberId && item.gsmId === actor.gsmId);
  if (!member) throw new Error('Member association not found.');
  member.permissions = {canRead: Boolean(permissions.canRead), canCommand: Boolean(permissions.canCommand), canManageMembers: false};
  const association = associations.find(item => item.userId === member.userId && item.gsmId === member.gsmId && item.role === ROLES.SUB);
  if (association) association.permissions = {...member.permissions};
  return {success: true, message: 'Permissions updated', data: member.permissions, meta: {mock: true}};
};
export const getPermissions = async ({memberId, actor}) => {
  requirePermission(canManageMembers(actor), 'Only MAIN users can view permissions.');
  const member = memberAssociations.find(item => item.id === memberId && item.gsmId === actor.gsmId);
  if (!member) throw new Error('Member association not found.');
  return {success: true, data: {...member.permissions}, meta: {mock: true}};
};
export default {getPermissions, updatePermissions};
