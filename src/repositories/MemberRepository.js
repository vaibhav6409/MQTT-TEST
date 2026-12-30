import {associations, machines, memberAssociations, users} from '../mock/data/mockState';
import {MEMBER_STATUS, ROLES, USER_LIMITS} from '../constants/appConstants';
import {DEFAULT_PERMISSIONS} from '../constants/permissions';
import {canManageMembers, requirePermission} from '../utils/permissions';
import {getNextSubClientIdentity} from '../constants/clientIdentities';
import {validateMobileNumber} from '../utils/mobileNumber';

const result = data => ({success: true, message: 'Request completed successfully', data, meta: {mock: true}});
const wait = () => new Promise(resolve => setTimeout(resolve, 180));
const requireManager = (actor, gsmId) => {
  requirePermission(actor?.gsmId === gsmId && canManageMembers(actor), 'Only the MAIN user can manage members for this GSM.');
};
export const listMembers = async ({gsmId, actor}) => {
  await wait(); requireManager(actor, gsmId);
  return result(memberAssociations.filter(member => member.gsmId === gsmId).map(member => ({...member, user: users.find(user => user.id === member.userId)})));
};
export const addMember = async ({gsmId, mobile, actor}) => {
  await wait(); requireManager(actor, gsmId);
  const validation = validateMobileNumber(mobile);
  if (!validation.valid) throw new Error(validation.message);
  const normalized = validation.value;
  const machine = machines.find(item => item.id === gsmId);
  if (!machine) throw new Error('GSM machine not found.');
  const activeMembers = memberAssociations.filter(item => item.gsmId === gsmId);
  const existingUser = users.find(item => item.mobile === normalized);
  if (activeMembers.some(item => users.find(user => user.id === item.userId)?.mobile === normalized) || associations.some(item => item.gsmId === gsmId && item.userId === existingUser?.id)) throw new Error('This mobile number is already linked to this GSM.');
  const currentSubAssociations = associations.filter(item => item.gsmId === gsmId && item.role === ROLES.SUB).length;
  if (currentSubAssociations >= USER_LIMITS.MAX_SUB_USERS || activeMembers.length >= USER_LIMITS.MAX_SUB_USERS) throw new Error('A GSM can have at most four SUB users.');
  const clientIdentity = getNextSubClientIdentity(associations, gsmId);
  if (!clientIdentity) throw new Error('A GSM can have at most four SUB users.');
  let user = existingUser;
  if (!user) { user = {id: `user-${Date.now()}`, mobile: normalized, name: 'New member'}; users.push(user); }
  const member = {id: `member-${Date.now()}`, userId: user.id, gsmId, clientIdentity, status: MEMBER_STATUS.ACTIVE, permissions: {...DEFAULT_PERMISSIONS.SUB}};
  memberAssociations.push(member);
  associations.push({userId: user.id, gsmId, role: ROLES.SUB, clientIdentity, permissions: {...member.permissions}});
  return result({...member, user});
};
export const updateMember = async ({gsmId, memberId, changes, actor}) => {
  await wait(); requireManager(actor, gsmId);
  const member = memberAssociations.find(item => item.id === memberId && item.gsmId === gsmId);
  if (!member) throw new Error('Member association not found.');
  if (Object.prototype.hasOwnProperty.call(changes, 'mobile')) {
    const validation = validateMobileNumber(changes.mobile);
    if (!validation.valid) throw new Error(validation.message);
    const duplicate = users.find(user => user.mobile === validation.value && user.id !== member.userId);
    if (duplicate) throw new Error('This mobile number already belongs to another account.');
    const user = users.find(item => item.id === member.userId);
    if (user) user.mobile = validation.value;
  }
  if (changes.status && Object.values(MEMBER_STATUS).includes(changes.status)) member.status = changes.status;
  if (typeof changes.name === 'string' && changes.name.trim()) {
    const user = users.find(item => item.id === member.userId);
    if (user) user.name = changes.name.trim();
  }
  return result({...member, user: users.find(item => item.id === member.userId)});
};
export const removeMember = async ({gsmId, memberId, actor}) => {
  await wait(); requireManager(actor, gsmId);
  const index = memberAssociations.findIndex(item => item.id === memberId && item.gsmId === gsmId);
  if (index < 0) throw new Error('Member association not found.');
  const [removed] = memberAssociations.splice(index, 1);
  // Removing the GSM association intentionally preserves the global user identity and its other associations.
  const associationIndex = associations.findIndex(item => item.userId === removed.userId && item.gsmId === gsmId && item.role === ROLES.SUB);
  if (associationIndex >= 0) associations.splice(associationIndex, 1);
  return result({removed: true, memberId: removed.id});
};

export const MemberRepository = {listMembers, addMember, updateMember, removeMember};
export default MemberRepository;
