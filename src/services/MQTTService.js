import {MOCK_MQTT_EVENTS, MOCK_MQTT_TOPICS} from '../mock/data/mqtt.mock';

let status = 'DISCONNECTED';
let timers = [];
let listeners = {};
const pendingCommands = new Map();
let commandSequence = 0;
const clearTimers = () => {timers.forEach(clearTimeout); timers = [];};
const emitDemoEvents = () => MOCK_MQTT_EVENTS.forEach((event, index) => timers.push(setTimeout(() => {
  if (listeners.canRead && listeners.topics?.includes(event.topic)) listeners.onMessage?.({...event, receivedAt: new Date().toISOString(), mock: true});
}, 900 + index * 1400)));

export const getConnectionStatus = () => status;
export const subscribe = async (topics, onMessage, {canRead = false} = {}) => {
  if (!canRead) throw new Error('Read permission is required to subscribe to telemetry or faults.');
  const list = Array.isArray(topics) ? topics : [topics];
  const allowedTopics = [MOCK_MQTT_TOPICS.telemetry, MOCK_MQTT_TOPICS.faults];
  if (list.some(topic => !allowedTopics.includes(topic))) throw new Error('Subscriptions must use an explicitly permitted topic.');
  listeners.onMessage = onMessage;
  listeners.topics = list;
  if (status === 'CONNECTED') emitDemoEvents();
  return {success: true, topics: list, mock: true};
};
export const unsubscribe = async () => {listeners.onMessage = undefined; listeners.topics = []; return {success: true, mock: true};};
export const connect = async ({onStatus, onMessage, canRead = false, canCommand = false, simulateFailure = false, simulateSubscriptionFailure = false} = {}) => {
  clearTimers();
  listeners = {...listeners, onStatus, canRead, canCommand, ...(onMessage ? {onMessage} : {})};
  status = 'CONNECTING';
  onStatus?.(status);
  timers.push(setTimeout(() => {
    if (simulateFailure) {
      status = 'ERROR';
      onStatus?.(status);
      timers.push(setTimeout(() => {
        status = 'RECONNECTING';
        onStatus?.(status);
        timers.push(setTimeout(() => {
          status = 'CONNECTED';
          onStatus?.(status);
          emitDemoEvents();
        }, 300));
      }, 400));
      return;
    }
    if (simulateSubscriptionFailure) {
      status = 'SUBSCRIPTION_ERROR';
      onStatus?.(status);
      return;
    }
    status = 'CONNECTED';
    onStatus?.(status);
    emitDemoEvents();
  }, 650));
  return {success: true, status, mock: true};
};
export const disconnect = async () => {
  clearTimers();
  for (const [commandId, pending] of pendingCommands) {
    clearTimeout(pending.timer);
    pending.reject(Object.assign(new Error('MQTT disconnected before command acknowledgement.'), {code: 'DISCONNECTED'}));
    pendingCommands.delete(commandId);
  }
  listeners = {onStatus: listeners.onStatus};
  status = 'DISCONNECTED';
  listeners.onStatus?.(status);
  return {success: true, status, mock: true};
};
export const refreshAuthorization = async () => ({success: true, refreshed: true, mock: true});
export const publish = async ({topic, payload, canCommand = false, simulate = 'success', timeoutMs = 1200}) => {
  if (!canCommand) throw new Error('Command permission is required to publish.');
  if (topic !== MOCK_MQTT_TOPICS.commands) throw new Error('The command topic is not authorized.');
  if (status !== 'CONNECTED') throw new Error('MQTT is not connected.');
  const commandId = `mock-command-${Date.now()}-${++commandSequence}`;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pendingCommands.delete(commandId);
      if (simulate === 'timeout') reject(Object.assign(new Error('No acknowledgement received before the command timed out.'), {code: 'COMMAND_TIMEOUT'}));
      else if (simulate === 'failure') reject(Object.assign(new Error('The demo command was rejected.'), {code: 'COMMAND_REJECTED'}));
      else resolve({success: true, commandId, accepted: true, acknowledgement: {status: 'ACKNOWLEDGED'}, payload, mock: true});
    }, Math.max(50, Math.min(timeoutMs, 5000)));
    pendingCommands.set(commandId, {timer, resolve, reject});
  });
};
export default {connect, disconnect, subscribe, unsubscribe, publish, refreshAuthorization, getConnectionStatus};
