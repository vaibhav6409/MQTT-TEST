import mqtt from 'mqtt';
import {APP_ENV} from '../constants/appConfig';
import {MQTT_CONNECTION_POLICY} from '../config/mqttConfig';
import {GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED} from '../constants/gsmProtocol';

let client;
let connectionStatus = 'DISCONNECTED';
let authorization;
let messageHandler;
let statusHandler;
let subscriptionsReady = false;
let subscriptionsSuppressed = false;

const updateStatus = value => {connectionStatus = value; statusHandler?.(value);};
const isExactTopic = topic => typeof topic === 'string' && topic.length > 0 && (!MQTT_CONNECTION_POLICY.rejectWildcardTopics || !/[+#]/.test(topic));
const classify = (topic, subscriptions) => subscriptions.find(item => typeof item === 'object' && item.topic === topic)?.kind || 'message';
const subscribeAuthorizedTopics = callback => {
  if (!client || !authorization) return callback?.(new Error('MQTT is not connected.'));
  const topics = authorization.subscriptions.map(item => item.topic);
  if (!topics.length || subscriptionsReady) {
    subscriptionsReady = true;
    return callback?.(null);
  }
  client.subscribe(topics, {qos: 0}, error => {
    if (!error) subscriptionsReady = true;
    callback?.(error || null);
  });
};

export const validateAuthorization = (config, {environment = APP_ENV, canRead = true, canCommand = false} = {}) => {
  if (!config?.brokerUrl || !config?.clientId || !config?.username || !config?.password) throw new Error('The API did not provide complete temporary MQTT credentials.');
  let url;
  try { url = new URL(config.brokerUrl); }
  catch (error) { throw new Error('The MQTT broker URL returned by the API is invalid.'); }
  if (environment === 'PROD' && url.protocol !== MQTT_CONNECTION_POLICY.productionProtocol) throw new Error('Production MQTT connections must use WSS.');
  const subscriptions = Array.isArray(config.subscriptions) ? config.subscriptions : [];
  if (canRead && (!subscriptions.length || subscriptions.some(topic => !isExactTopic(typeof topic === 'string' ? topic : topic?.topic)))) throw new Error('The API did not provide a valid scoped MQTT subscription list.');
  if (config.commandTopic && !isExactTopic(config.commandTopic)) throw new Error('The API returned an invalid command topic.');
  if (canCommand && !config.commandTopic) throw new Error('The API did not authorize a command topic for this association.');
  return {...config, subscriptions: canRead ? subscriptions.map(item => typeof item === 'string' ? {topic: item, kind: 'message'} : item) : [], commandTopic: canCommand ? config.commandTopic : undefined};
};

export const connect = async (config, {onStatus, onMessage, onError, canRead = true, canCommand = false, environment = APP_ENV} = {}) => {
  await disconnect();
  subscriptionsSuppressed = false;
  authorization = validateAuthorization(config, {environment, canRead, canCommand});
  messageHandler = onMessage;
  statusHandler = onStatus;
  updateStatus('CONNECTING');
  return new Promise((resolve, reject) => {
    let settled = false;
    client = mqtt.connect(authorization.brokerUrl, {
      clientId: authorization.clientId,
      username: authorization.username,
      password: authorization.password,
      clean: true,
      reconnectPeriod: 3000,
      connectTimeout: 10000,
    });
    client.on('connect', () => {
      updateStatus('CONNECTED');
      subscriptionsReady = false;
      if (subscriptionsSuppressed) { if (!settled) {settled = true; resolve({success: true, status: connectionStatus});} return; }
      subscribeAuthorizedTopics(error => {
        if (error) {
          updateStatus('SUBSCRIPTION_ERROR');
          onError?.(error);
          if (!settled) {settled = true; reject(error);}
          return;
        }
        if (!settled) {settled = true; resolve({success: true, status: connectionStatus});}
      });
    });
    client.on('message', (topic, rawMessage) => {
      const message = rawMessage.toString();
      let data = null;
      let parseError = false;
      try { data = JSON.parse(message); } catch (error) {parseError = true;}
      messageHandler?.({kind: classify(topic, authorization?.subscriptions || []), topic, message, data, parseError, receivedAt: new Date().toISOString(), mock: false});
    });
    client.on('reconnect', () => {subscriptionsReady = false; updateStatus('RECONNECTING');});
    client.on('close', () => {subscriptionsReady = false; updateStatus('DISCONNECTED');});
    client.on('error', error => {
      updateStatus('ERROR');
      onError?.(error);
      if (!settled) {settled = true; reject(error);}
    });
  });
};

export const subscribe = async (onMessage, {canRead = false} = {}) => {
  if (!canRead) throw new Error('Read permission is required to subscribe to telemetry or faults.');
  messageHandler = onMessage;
  subscriptionsSuppressed = false;
  if (connectionStatus !== 'CONNECTED' || !client || !authorization) return {success: true, pending: true};
  return new Promise((resolve, reject) => subscribeAuthorizedTopics(error => error ? reject(error) : resolve({success: true, topics: authorization.subscriptions.map(item => item.topic)})));
};
export const unsubscribe = async () => {
  subscriptionsSuppressed = true;
  subscriptionsReady = false;
  if (!client || !authorization) return {success: true};
  return new Promise((resolve, reject) => client.unsubscribe(authorization.subscriptions.map(item => item.topic), error => error ? reject(error) : resolve({success: true})));
};
export const publish = async ({topic, payload, canCommand = false}) => {
  if (!canCommand) throw new Error('Command permission is required to publish.');
  if (!GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED) throw new Error('Live publishing is disabled until the GSM protocol values are confirmed.');
  if (connectionStatus !== 'CONNECTED' || !client || !authorization) throw new Error('MQTT is not connected.');
  const authorizedTopic = authorization.commandTopic;
  if (!authorizedTopic || (topic && topic !== authorizedTopic)) throw new Error('The API has not authorized this command topic.');
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return new Promise((resolve, reject) => client.publish(authorizedTopic, body, {qos: authorization.commandQos || 1}, error => {
    if (error) reject(error);
    else resolve({success: true, accepted: true, brokerAcknowledged: true, businessAcknowledgementPending: true, mock: false});
  }));
};
export const refreshAuthorization = async (config, options = {}) => {
  if (!config) throw new Error('A refreshed MQTT authorization response is required.');
  const wasConnected = connectionStatus === 'CONNECTED';
  const callbacks = {onStatus: statusHandler, onMessage: messageHandler};
  await disconnect();
  authorization = validateAuthorization(config, options);
  if (wasConnected) return connect(authorization, {...callbacks, ...options});
  return {success: true, refreshed: true};
};
export const disconnect = async () => {
  const current = client;
  const currentAuthorization = authorization;
  client = null;
  authorization = null;
  subscriptionsReady = false;
  subscriptionsSuppressed = false;
  if (current) {
    const topics = currentAuthorization?.subscriptions?.map(item => item.topic) || [];
    if (topics.length && connectionStatus === 'CONNECTED') {
      try {
        await new Promise(resolve => {
          const timeout = setTimeout(resolve, 500);
          current.unsubscribe(topics, () => {clearTimeout(timeout); resolve();});
        });
      } catch (error) {
        if (__DEV__) console.warn('MQTT topic cleanup failed; closing the clean broker session.', error?.message || error);
      }
    }
    current.end(true);
  }
  updateStatus('DISCONNECTED');
  return {success: true, status: connectionStatus};
};
export const getConnectionStatus = () => connectionStatus;
export default {connect, disconnect, subscribe, unsubscribe, publish, refreshAuthorization, getConnectionStatus};
