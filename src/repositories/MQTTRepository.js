import {apiCall} from '../common/api';
import {apiEndpoints} from '../constants/apiEndpoints';
import LiveMQTTService from '../services/LiveMQTTService';
import {GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED} from '../constants/gsmProtocol';

let activeGsmId;
let permissions = {canRead: false, canCommand: false};

export const connect = async ({gsmId, association, onStatus, onMessage, onError} = {}) => {
  permissions = {
    canRead: association?.permissions?.canRead === true,
    canCommand: association?.permissions?.canCommand === true,
  };
  if (!permissions.canRead && !permissions.canCommand) {
    onStatus?.('DISCONNECTED');
    return {success: true, skipped: true, reason: 'NO_ACCESS'};
  }
  try {
    const response = await apiCall(apiEndpoints.machines.mqttConnection(gsmId), {method: 'POST'});
    activeGsmId = gsmId;
    return await LiveMQTTService.connect(response?.data || response, {
      onStatus, onMessage, onError,
      canRead: permissions.canRead,
      canCommand: permissions.canCommand,
    });
  } catch (error) {
    activeGsmId = undefined;
    onStatus?.('ERROR');
    onError?.(error);
    throw error;
  }
};

export const disconnect = async gsmId => {
  const revokeId = activeGsmId && (!gsmId || gsmId === activeGsmId) ? activeGsmId : null;
  const result = await LiveMQTTService.disconnect();
  activeGsmId = undefined;
  permissions = {canRead: false, canCommand: false};
  if (revokeId) {
    try {
      await apiCall(apiEndpoints.machines.mqttDisconnect(revokeId), {method: 'POST'});
    } catch (error) {
      if (__DEV__) console.warn('MQTT authorization revocation failed.', error?.message || error);
    }
  }
  return result;
};

export const subscribe = (topics, onMessage) => {
  if (!permissions.canRead) throw new Error('Read permission is required to subscribe to machine data.');
  return LiveMQTTService.subscribe(onMessage, {canRead: true});
};

export const unsubscribe = () => LiveMQTTService.unsubscribe();

export const publish = input => {
  if (!permissions.canCommand) throw new Error('Command permission is required to publish.');
  if (!GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED) {
    throw new Error('Live commands are disabled until the GSM protocol is confirmed.');
  }
  return LiveMQTTService.publish({...input, canCommand: true});
};

export const getConnectionStatus = () => LiveMQTTService.getConnectionStatus();

export const refreshAuthorization = async gsmId => {
  const response = await apiCall(apiEndpoints.machines.mqttRefresh(gsmId), {method: 'POST'});
  return LiveMQTTService.refreshAuthorization(response?.data || response, permissions);
};

export default {connect, disconnect, subscribe, unsubscribe, publish, getConnectionStatus, refreshAuthorization};
