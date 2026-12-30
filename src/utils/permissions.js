import {ROLES} from '../constants/appConstants';

export const canRead = association => association?.permissions?.canRead === true;
export const canCommand = association => association?.permissions?.canCommand === true;
export const canManageMembers = association => association?.role === ROLES.MAIN && association?.permissions?.canManageMembers === true;

export const requirePermission = (allowed, message = 'You do not have permission to perform this action.') => {
  if (!allowed) throw Object.assign(new Error(message), {code: 'FORBIDDEN'});
};

export default {canRead, canCommand, canManageMembers, requirePermission};
