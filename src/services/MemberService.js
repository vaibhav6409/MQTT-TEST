import {USE_MOCK_DATA} from '../config/appConfig';
import apiClient from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import * as Mock from '../repositories/MemberRepository';
import {canManageMembers, requirePermission} from '../utils/permissions';
import {validateMobileNumber} from '../utils/mobileNumber';
import {showToast} from '../common/toast';

const withSuccessToast = (request, message) => Promise.resolve(request).then(result => {showToast.success(message); return result;});

const authorize = actor => requirePermission(canManageMembers(actor), 'Only the MAIN user can manage members for this GSM.');

export const listMembers = input => {authorize(input.actor); return USE_MOCK_DATA ? Mock.listMembers(input) : apiClient.request(apiEndpoints.machines.members(input.gsmId));};
export const addMember = input => {authorize(input.actor); const mobile = validateMobileNumber(input.mobile); if (!mobile.valid) throw new Error(mobile.message); return withSuccessToast(USE_MOCK_DATA ? Mock.addMember({...input, mobile: mobile.value}) : apiClient.request(apiEndpoints.machines.members(input.gsmId), {method: 'POST', body: {mobile: mobile.value}}), 'Member added successfully');};
export const updateMember = input => {authorize(input.actor); const changes = {...input.changes}; if (Object.prototype.hasOwnProperty.call(changes, 'mobile')) {const mobile = validateMobileNumber(changes.mobile); if (!mobile.valid) throw new Error(mobile.message); changes.mobile = mobile.value;} return withSuccessToast(USE_MOCK_DATA ? Mock.updateMember({...input, changes}) : apiClient.request(apiEndpoints.members.byId(input.memberId), {method: 'PUT', body: changes}), 'Member details updated');};
export const removeMember = input => {authorize(input.actor); return withSuccessToast(USE_MOCK_DATA ? Mock.removeMember(input) : apiClient.request(apiEndpoints.members.byId(input.memberId), {method: 'DELETE'}), 'Member removed from this GSM');};
export default {listMembers, addMember, updateMember, removeMember};
