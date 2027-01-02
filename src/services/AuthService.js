import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import {validateMobileNumber} from '../utils/mobileNumber';
export const DEFAULT_PASSWORD='Mqtt@123';
const buildPayload=({mobile,gsmNumber,location})=>{
 const result=validateMobileNumber(mobile),gsm=String(gsmNumber||'').trim();
 if(!result.valid)throw new Error(result.message);
 if(!/^[A-Za-z0-9-]{3,32}$/.test(gsm))throw new Error('Enter a valid GSM IMEI or GSM ID.');
 if(!location||!Number.isFinite(location.latitude)||!Number.isFinite(location.longitude))throw Object.assign(new Error('Current location is required.'),{code:'LOCATION_REQUIRED'});
 return {mobileNumber:result.value,gsmImeiNumber:gsm,Password:DEFAULT_PASSWORD,latitude:location.latitude,longitude:location.longitude,locationAccuracy:location.accuracy??null,locationCapturedAt:location.capturedAt||new Date().toISOString()};
};
const unwrap=response=>{if(!response?.success)throw new Error(response?.message||'The server could not complete the request.');return response.data||{};};
const normalizeSession=(data,credentials={})=>{
 if(!data?.token||!data?.refreshToken)throw Object.assign(new Error('The authentication response is missing token details.'),{code:'AUTH_RESPONSE_INVALID'});
 return {accessToken:data.token,refreshToken:data.refreshToken,userId:data.userId,role:data.role,expiresAt:data.expiresAt,refreshTokenExpiresAt:data.refreshTokenExpiresAt,mobileNumber:credentials.mobile||credentials.mobileNumber||'',loginIdentifier:credentials.mobile||credentials.mobileNumber||'',gsmImeiNumber:credentials.gsmNumber||''};
};
export const login=async credentials=>{
 const payload=buildPayload(credentials);
 const response=await apiCall(apiEndpoints.auth.login,{method:'POST',body:{loginIdentifier:payload.mobileNumber,gsmImeiNumber:payload.gsmImeiNumber,Password:payload.Password,latitude:payload.latitude,longitude:payload.longitude,locationAccuracy:payload.locationAccuracy,locationCapturedAt:payload.locationCapturedAt}});
 return normalizeSession(unwrap(response),credentials);
};
export const register=async credentials=>{
 const response=await apiCall(apiEndpoints.auth.register,{method:'POST',body:buildPayload(credentials)});
 return normalizeSession(unwrap(response),credentials);
};
export const refreshSession=async session=>{
 if(!session?.refreshToken)throw new Error('Refresh token is unavailable. Please sign in again.');
 const response=await apiCall(apiEndpoints.auth.refresh,{method:'POST',body:{refreshToken:session.refreshToken},skipAuth:true});
 const data=unwrap(response);
 return {...normalizeSession(data,session),userId:data.userId||session.userId,role:data.role||session.role,mobileNumber:session.mobileNumber||session.loginIdentifier,gsmImeiNumber:session.gsmImeiNumber};
};
export default {login,register,refreshSession};
