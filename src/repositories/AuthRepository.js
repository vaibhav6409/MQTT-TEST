import {associations, machines, memberAssociations, users} from '../mock/data/mockState';
import {DEFAULT_PERMISSIONS} from '../constants/permissions';
import {ROLES, USER_LIMITS} from '../constants/appConstants';
import {getNextSubClientIdentity} from '../constants/clientIdentities';
import {validateMobileNumber} from '../utils/mobileNumber';

const response = (data, message = 'Request completed successfully') => ({success: true, message, data, meta: {mock: true}});
const delay = () => new Promise(resolve => setTimeout(resolve, 250));
const machinesForUser = userId => associations.filter(item => item.userId === userId).map(item => ({...machines.find(machine => machine.id === item.gsmId), association: item}));

export const login = async ({mobile, gsmNumber}) => {
  const mobileValidation = validateMobileNumber(mobile);
  if (!mobileValidation.valid) throw new Error(mobileValidation.message);
  await delay();
  const user = users.find(item => item.mobile === mobileValidation.value);
  const machine = machines.find(item => item.gsmNumber.toLowerCase() === gsmNumber.trim().toLowerCase());
  const association = user && machine && associations.find(item => item.userId === user.id && item.gsmId === machine.id);
  if (!association) throw Object.assign(new Error('No account is linked to this mobile number and GSM.'), {code: 'AUTH_INVALID'});
  return response({user, machine, association, machines: machinesForUser(user.id), accessToken: `mock-${user.id}-${Date.now()}`, expiresAt: Date.now() + 3600000});
};

export const register = async ({mobile, gsmNumber}) => {
  const mobileValidation = validateMobileNumber(mobile);
  if (!mobileValidation.valid) throw new Error(mobileValidation.message);
  await delay();
  const machine = machines.find(item => item.gsmNumber.toLowerCase() === gsmNumber.trim().toLowerCase());
  if (!machine) throw Object.assign(new Error('That GSM machine is not registered.'), {code: 'GSM_NOT_FOUND'});
  let user = users.find(item => item.mobile === mobileValidation.value);
  if (user && associations.some(item => item.userId === user.id && item.gsmId === machine.id)) throw Object.assign(new Error('This mobile number is already registered for this GSM.'), {code: 'DUPLICATE_ASSOCIATION'});
  const related = associations.filter(item => item.gsmId === machine.id);
  if (related.length >= USER_LIMITS.MAX_USERS_PER_GSM) throw Object.assign(new Error('This GSM has reached its user limit.'), {code: 'USER_LIMIT'});
  const role = related.length === 0 ? ROLES.MAIN : ROLES.SUB;
  const clientIdentity = role === ROLES.MAIN ? 'MAIN' : getNextSubClientIdentity(associations, machine.id);
  if (!clientIdentity) throw Object.assign(new Error('This GSM has reached its four SUB identity limit.'), {code: 'USER_LIMIT'});
  if (!user) { user = {id: `user-${Date.now()}`, mobile: mobileValidation.value, name: 'New user'}; users.push(user); }
  const association = {userId: user.id, gsmId: machine.id, role, clientIdentity, permissions: {...DEFAULT_PERMISSIONS[role]}};
  associations.push(association);
  if (role === ROLES.SUB) memberAssociations.push({id: `member-${Date.now()}`, userId: user.id, gsmId: machine.id, clientIdentity, status: 'ACTIVE', permissions: {...association.permissions}});
  return response({user, machine, association, machines: machinesForUser(user.id), accessToken: `mock-${user.id}-${Date.now()}`, expiresAt: Date.now() + 3600000}, 'Registration completed');
};

export const AuthRepository = {login, register};
export default AuthRepository;
