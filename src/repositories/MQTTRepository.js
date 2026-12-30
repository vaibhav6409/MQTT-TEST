import {USE_MOCK_DATA} from '../config/appConfig';
import {apiEndpoints} from '../constants/apiEndpoints';
import apiClient from '../services/apiClient';
import MockMQTTService from '../services/MQTTService';
import LiveMQTTService from '../services/LiveMQTTService';
import {GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED} from '../constants/gsmProtocol';

let activeLiveGsmId;
let activePermissions = {canRead: false, canCommand: false};

export const connect = async ({gsmId, association, onStatus, onMessage, onError, ...options} = {}) => {
  activePermissions = {canRead: association?.permissions?.canRead === true, canCommand: association?.permissions?.canCommand === true};
  if (!activePermissions.canRead && !activePermissions.canCommand) {
    onStatus?.('DISCONNECTED');
    return {success: true, skipped: true, reason: 'NO_ACCESS'};
  }
  if (USE_MOCK_DATA) return MockMQTTService.connect({onStatus, onMessage, canRead: association?.permissions?.canRead === true, canCommand: association?.permissions?.canCommand === true, ...options});
  try {
    const response = await apiClient.request(apiEndpoints.machines.mqttConnection(gsmId), {method: 'POST'});
    activeLiveGsmId = gsmId;
    return await LiveMQTTService.connect(response?.data, {onStatus, onMessage, onError, canRead: association?.permissions?.canRead === true, canCommand: association?.permissions?.canCommand === true});
  } catch (error) {
    activeLiveGsmId = undefined;
    onStatus?.('ERROR');
    onError?.(error);
    throw error;
  }
};

export const disconnect = async gsmId => {
  if (USE_MOCK_DATA) {
    activePermissions = {canRead: false, canCommand: false};
    return MockMQTTService.disconnect();
  }
  const revokeGsmId = activeLiveGsmId && (!gsmId || gsmId === activeLiveGsmId) ? activeLiveGsmId : undefined;
  const result = await LiveMQTTService.disconnect();
  activeLiveGsmId = undefined;
  activePermissions = {canRead: false, canCommand: false};
  if (revokeGsmId) {
    try { await apiClient.request(apiEndpoints.machines.mqttDisconnect(revokeGsmId), {method: 'POST'}); }
    catch (error) { if (__DEV__) console.warn('MQTT revocation request failed; local credentials were cleared.', error?.message || error); }
  }
  return result;
};

export const subscribe = (topics, onMessage) => {
  if (!activePermissions.canRead) throw new Error('Read permission is required to subscribe to telemetry or faults.');
  return USE_MOCK_DATA ? MockMQTTService.subscribe(topics, onMessage, {canRead: true}) : LiveMQTTService.subscribe(onMessage, {canRead: true});
};
export const unsubscribe = () => USE_MOCK_DATA ? MockMQTTService.unsubscribe() : LiveMQTTService.unsubscribe();
export const publish = input => {
  const canSend = activePermissions.canCommand;
  if (!canSend) throw new Error('Command permission is required to publish.');
  if (USE_MOCK_DATA) return MockMQTTService.publish({...input, canCommand: canSend});
  if (!GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED) throw new Error('Live publishing is disabled until the GSM protocol values are confirmed.');
  return LiveMQTTService.publish({...input, canCommand: canSend});
};
export const getConnectionStatus = () => USE_MOCK_DATA ? MockMQTTService.getConnectionStatus() : LiveMQTTService.getConnectionStatus();
export const refreshAuthorization = async gsmId => {
  if (USE_MOCK_DATA) return MockMQTTService.refreshAuthorization();
  const response = await apiClient.request(apiEndpoints.machines.mqttRefresh(gsmId), {method: 'POST'});
  return LiveMQTTService.refreshAuthorization(response?.data, activePermissions);
};

export default {connect, disconnect, subscribe, unsubscribe, publish, getConnectionStatus, refreshAuthorization};
