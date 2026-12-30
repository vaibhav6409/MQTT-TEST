import {login, register} from '../src/repositories/AuthRepository';
import * as AuthService from '../src/services/AuthService';
import * as storageService from '../src/services/storageService';
import * as MemberRepository from '../src/repositories/MemberRepository';
import {updatePermissions} from '../src/repositories/PermissionRepository';
import * as MQTTService from '../src/services/MQTTService';
import {createApiClient} from '../src/services/apiClient';
import * as MachineRepository from '../src/repositories/MachineRepository';
import * as MachineService from '../src/services/MachineService';
import * as MemberService from '../src/services/MemberService';
import * as PermissionService from '../src/services/PermissionService';
import * as MQTTRepository from '../src/repositories/MQTTRepository';
import {getApiBaseUrl} from '../src/config/apiConfig';
import {API_TIMEOUT_MS} from '../src/config/apiConfig';
import {validateAuthorization} from '../src/services/LiveMQTTService';
import * as LiveMQTTService from '../src/services/LiveMQTTService';
import mqtt from 'mqtt';
import {getVersionLabel} from '../src/utils/versionUtils';
import {associations, memberAssociations} from '../src/mock/data/mockState';
import {parseGsmTelemetry, getActiveFaults} from '../src/services/gsmTelemetryParser';
import {buildMotorCommand, MOTOR_COMMANDS, GSM_SETTING_SECTIONS, GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED} from '../src/constants/gsmProtocol';
import {CLIENT_IDENTITIES} from '../src/constants/clientIdentities';

const mainActor = {role: 'MAIN', gsmId: 'GSM-1001', permissions: {canManageMembers: true}};
const subActor = {role: 'SUB', gsmId: 'GSM-1001', permissions: {canManageMembers: false}};

beforeEach(() => {
  if (!memberAssociations.some(member => member.id === 'member-1')) {
    memberAssociations.unshift({id: 'member-1', userId: 'user-sub', gsmId: 'GSM-1001', clientIdentity: 'SUB1', status: 'ACTIVE', permissions: {canRead: true, canCommand: false, canManageMembers: false}});
  }
  if (!associations.some(item => item.userId === 'user-sub' && item.gsmId === 'GSM-1001')) {
    associations.push({userId: 'user-sub', gsmId: 'GSM-1001', role: 'SUB', clientIdentity: 'SUB1', permissions: {canRead: true, canCommand: false, canManageMembers: false}});
  }
});

test('one mobile can have different roles for different GSM associations', async () => {
  const main = await login({mobile: '9000000001', gsmNumber: 'GSM-1001'});
  const sub = await login({mobile: '9000000001', gsmNumber: 'GSM-1002'});
  expect(main.data.association.role).toBe('MAIN');
  expect(sub.data.association.role).toBe('SUB');
  expect(main.data.machines).toHaveLength(2);
});

test('GSM parser reads protocol variable arrays and the protocol misspelling without guessing motor status', () => {
  const parsed = parseGsmTelemetry({UnitID: 'GSM-123', DT: 'D30-09-2026T17:29:02', Variables: [{RYV: 437.8}, {YBV: 430.7}, {BRV: 427.4}, {RC: 1.1}, {YC: 2.2}, {BC: 3.3}, {BATV: 12.4}, {SIGP: 26}], FoultFlag: [{Uvflag: 0}, {Ovflag: 1}]});
  expect(parsed.telemetry).toMatchObject({RYV: 437.8, YBV: 430.7, BRV: 427.4, RC: 1.1, YC: 2.2, BC: 3.3, BATV: 12.4, SIGP: 26});
  expect(getActiveFaults(parsed.faultFlags)).toEqual(['Ovflag']);
  expect(parsed.motorStatus).toEqual({state: 'UNKNOWN', updatedAt: null});
  expect(parseGsmTelemetry({FaultFlag: [{Cablflag: 1}]}).faultFlags).toEqual({Cablflag: 1});
});

test('telemetry parser accepts a normalized fixture matching the supplied json.c packet', () => {
  const packet = JSON.stringify({FunctionName: 10, UnitID: 'GSM-TEST', Username: ' ', Password: ' ', DT: 'D30-09-2026T17:29:02', Variables: [{GsmAsID: 1}, {IMEI: '000000000000000'}, {RYV: 437.8}, {YBV: 430.7}, {BRV: 427.4}, {RC: 0}, {YC: 0}, {BC: 0}, {BATV: 0}, {SIGP: 26}], FoultFlag: [{Uvflag: 0}, {Ovflag: 0}, {VLEDflag: 0}, {OVCflag: 0}, {UDCflag: 0}, {Cledflag: 0}, {Rsppflag: 0}, {Vsppflag: 0}, {Vsledflag: 0}, {Csppflag: 0}, {Statripflag: 0}, {Powoffflag: 0}, {Cablflag: 0}]});
  const parsed = parseGsmTelemetry(packet);
  expect(parsed).toMatchObject({unitId: 'GSM-TEST', receivedAt: 'D30-09-2026T17:29:02', hasTelemetry: true, telemetry: {RYV: 437.8, YBV: 430.7, BRV: 427.4, RC: 0, YC: 0, BC: 0, BATV: 0, SIGP: 26}});
  expect(parsed.motorStatus.state).toBe('UNKNOWN');
});

test('client identities and motor tokens match the supplied GSM protocol constraints', () => {
  expect(CLIENT_IDENTITIES).toEqual(['MAIN', 'SUB1', 'SUB2', 'SUB3', 'SUB4']);
  expect(MOTOR_COMMANDS).toEqual({ON: {commandType: 'MOTOR_CMD', commandData: 'onmotor'}, OFF: {commandType: 'MOTOR_OFF', commandData: 'offmotor'}});
  expect(buildMotorCommand({action: 'ON', unitId: 'GSM-1', mobile: '9000000001', clientId: 'CLIENT_ID_FROM_API', functionName: 'FUNCTION_ID_FROM_API', timestamp: '2026-12-12T00:00:00.000Z'})).toMatchObject({DataType: 'MobileClientCmd', Variables: [{ClintID: 'CLIENT_ID_FROM_API'}, {Phno: '9000000001'}], CmdType: ['MoterCmd', [{ComandType: 'MOTOR_CMD', ComandData: 'onmotor'}]]});
  expect(() => buildMotorCommand({action: 'OFF', unitId: 'GSM-1', mobile: '9000000001'})).toThrow(/protocol function ID/);
  expect(GSM_SETTING_SECTIONS.map(section => section.title)).toEqual(['Device Information', 'SIM Information', 'System Settings', 'Motor Settings', 'Overload Protection', 'No Load Protection', 'No Load Reset']);
  expect(GSM_SETTING_SECTIONS.flatMap(section => section.fields)).toEqual(['MQTT_SEAT_FW_NO', 'MQTT_SEAT_IMEI_NO', 'MQTT_SEAT_COMPANY_NO', 'MQTT_SEAT_SERVICE_NO', 'MQTT_SEAT_MAS_P_NO', 'MQTT_SEAT_SUB_A_NO', 'MQTT_SEAT_SUB_B_NO', 'MQTT_SEAT_SUB_C_NO', 'MQTT_SEAT_SUB_D_NO', 'MQTT_SEAT_PHONE_NO', 'MQTT_SEAT_IMSI_NO', 'MQTT_SEAT_ICCID_NO', 'MQTT_SEAT_SIM_USE_NAME', 'MQTT_SEAT_SIM_USE_PASS', 'MQTT_SEAT_SIM_APN_NAME', 'MQTT_SEAT_SIM_APN_PASS', 'MQTT_SEAT_SIM_OPT_NAME', 'MQTT_SEAT_PDP_CONTEXT', 'MQTT_SEAT_UFS_ERASED', 'MQTT_SEAT_SMS_LANGUAGE', 'MQTT_SEAT_AM_SWITCH', 'MQTT_SEAT_CABLE_ON', 'MQTT_SEAT_MOTOR_ON', 'MQTT_SEAT_OL_ON', 'MQTT_SEAT_OLA', 'MQTT_SEAT_OLTD', 'MQTT_SEAT_NL_ON', 'MQTT_SEAT_NLA', 'MQTT_SEAT_NLTD', 'MQTT_SEAT_NL_RST_ON', 'MQTT_SEAT_NL_RST_PW', 'MQTT_SEAT_NL_RST_HH', 'MQTT_SEAT_NL_RST_MM']);
  expect(GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED).toBe(false);
});

test('registration rejects duplicates and assigns SUB for an occupied GSM', async () => {
  await expect(register({mobile: '9000000001', gsmNumber: 'GSM-1001'})).rejects.toMatchObject({code: 'DUPLICATE_ASSOCIATION'});
  const result = await register({mobile: '9111111111', gsmNumber: 'GSM-1001'});
  expect(result.data.association.role).toBe('SUB');
  const secondMachine = await register({mobile: '9111111111', gsmNumber: 'GSM-1002'});
  expect(secondMachine.data.user.id).toBe(result.data.user.id);
  expect(secondMachine.data.association.role).toBe('SUB');
  expect(secondMachine.data.machines).toHaveLength(2);
});

test('SUB add and edit validate India-only mobile numbers through the shared validator', async () => {
  expect(() => MemberService.addMember({gsmId: 'GSM-1001', mobile: '12345', actor: mainActor})).toThrow(/exactly 10 digits/);
  expect(() => MemberService.updateMember({memberId: 'member-1', changes: {mobile: '5123456789'}, actor: mainActor})).toThrow(/start with 6, 7, 8 or 9/);
  const added = await MemberRepository.addMember({gsmId: 'GSM-1001', mobile: '9666666666', actor: mainActor});
  const edited = await MemberRepository.updateMember({gsmId: 'GSM-1001', memberId: added.data.id, changes: {mobile: ' 9777777777 '}, actor: mainActor});
  expect(edited.data.user.mobile).toBe('9777777777');
  await expect(MemberRepository.updateMember({gsmId: 'GSM-1001', memberId: added.data.id, changes: {mobile: '9000000001'}, actor: mainActor})).rejects.toThrow(/already belongs/);
  await MemberRepository.removeMember({gsmId: 'GSM-1001', memberId: added.data.id, actor: mainActor});
});

test('session refresh/logout and preference storage use safe shared services', async () => {
  const session = (await login({mobile: '9000000001', gsmNumber: 'GSM-1001'})).data;
  const refreshed = await AuthService.refreshSession(session);
  expect(refreshed.data.expiresAt).toBeGreaterThan(session.expiresAt);
  expect(await AuthService.logout(refreshed.data)).toMatchObject({success: true, meta: {mock: true}});
  expect(await storageService.setObject('@gsm-controller/preferences', {language: 'en'})).toBe(true);
  expect(await storageService.getObject('@gsm-controller/preferences')).toEqual({language: 'en'});
  await storageService.setItem('@gsm-controller/broken', '{not json');
  expect(await storageService.getObject('@gsm-controller/broken')).toBeNull();
  await storageService.setItem('@another-module/keep', 'untouched');
  await storageService.setItem('@gsm-controller/temp', 'remove');
  expect(await storageService.clearStorage()).toBe(true);
  expect(await storageService.getItem('@another-module/keep')).toBe('untouched');
  await expect(AuthService.refreshSession({accessToken: 'expired-token'})).rejects.toMatchObject({code: 'SESSION_EXPIRED'});
  expect((await MachineRepository.getMachine({gsmId: 'GSM-1002', association: {permissions: {canRead: true}}})).data.status).toBe('OFFLINE');
});

test('member operations enforce role, duplicate, four-SUB cap and preserve the global account', async () => {
  await expect(MemberRepository.listMembers({gsmId: 'GSM-1001', actor: subActor})).rejects.toMatchObject({code: 'FORBIDDEN'});
  await expect(MemberRepository.addMember({gsmId: 'GSM-1001', mobile: '9000000002', actor: mainActor})).rejects.toThrow(/already linked/);
  const added = [];
  const remainingSlots = 4 - memberAssociations.filter(item => item.gsmId === 'GSM-1001').length;
  const mobiles = ['9222222221', '9222222222', '9222222223'];
  for (const mobile of mobiles.slice(0, remainingSlots)) {
    added.push(await MemberRepository.addMember({gsmId: 'GSM-1001', mobile, actor: mainActor}));
  }
  await expect(MemberRepository.addMember({gsmId: 'GSM-1001', mobile: '9222222224', actor: mainActor})).rejects.toThrow(/at most four/);
  const update = await MemberRepository.updateMember({gsmId: 'GSM-1001', memberId: added[0].data.id, changes: {name: 'Updated'}, actor: mainActor});
  expect(update.data.user.name).toBe('Updated');
  expect((await login({mobile: added[0].data.user.mobile, gsmNumber: 'GSM-1001'})).data.association.role).toBe('SUB');
  associations.push({userId: added[0].data.user.id, gsmId: 'GSM-1002', role: 'SUB', permissions: {canRead: true, canCommand: false, canManageMembers: false}});
  await MemberRepository.removeMember({gsmId: 'GSM-1001', memberId: added[0].data.id, actor: mainActor});
  await expect(login({mobile: added[0].data.user.mobile, gsmNumber: 'GSM-1001'})).rejects.toMatchObject({code: 'AUTH_INVALID'});
  expect((await login({mobile: added[0].data.user.mobile, gsmNumber: 'GSM-1002'})).data.association.role).toBe('SUB');
  await MemberRepository.removeMember({gsmId: 'GSM-1001', memberId: 'member-1', actor: mainActor});
  const linkedElsewhere = await login({mobile: '9000000002', gsmNumber: 'GSM-1002'});
  expect(linkedElsewhere.data.association.role).toBe('MAIN');
});

test('read and command permissions update independently and SUB cannot change them', async () => {
  await expect(updatePermissions({memberId: 'member-1', permissions: {canRead: false}, actor: subActor})).rejects.toMatchObject({code: 'FORBIDDEN'});
  const result = await updatePermissions({memberId: 'member-1', permissions: {canRead: false, canCommand: true}, actor: mainActor});
  expect(result.data).toMatchObject({canRead: false, canCommand: true, canManageMembers: false});
  const authenticated = await login({mobile: '9000000002', gsmNumber: 'GSM-1001'});
  expect(authenticated.data.association.permissions).toMatchObject({canRead: false, canCommand: true});
});

test('read permission is enforced by machine service and repository, including faults', async () => {
  const denied = {role: 'SUB', gsmId: 'GSM-1001', permissions: {canRead: false, canCommand: true}};
  await expect(MachineRepository.getMachine({gsmId: denied.gsmId, association: denied})).rejects.toMatchObject({code: 'FORBIDDEN'});
  await expect(MachineRepository.getFaults({gsmId: denied.gsmId, association: denied})).rejects.toMatchObject({code: 'FORBIDDEN'});
  expect(() => MachineService.getMachine(denied.gsmId, denied)).toThrow(expect.objectContaining({code: 'FORBIDDEN'}));
  expect((await MachineRepository.getMachine({gsmId: 'GSM-1001', association: {permissions: {canRead: true}}})).data.telemetry.fields).toHaveLength(3);
});

test('service and MQTT repository boundaries enforce role and independent command/read grants', async () => {
  expect(() => MemberService.listMembers({gsmId: 'GSM-1001', actor: subActor})).toThrow(expect.objectContaining({code: 'FORBIDDEN'}));
  expect(() => PermissionService.updatePermissions({memberId: 'member-1', permissions: {canRead: true, canCommand: true}, actor: subActor})).toThrow(expect.objectContaining({code: 'FORBIDDEN'}));
  await expect(MQTTService.subscribe(['demo/telemetry'], () => {}, {canRead: false})).rejects.toThrow(/Read permission/);
  expect(() => MQTTRepository.publish({topic: 'demo/commands/authorized', payload: {}, association: subActor})).toThrow(/Command permission/);
  const auth = {brokerUrl: 'wss://broker.example.test/mqtt', clientId: 'client', username: 'u', password: 'p', subscriptions: [{topic: 'private/telemetry', kind: 'telemetry'}], commandTopic: 'private/command'};
  expect(validateAuthorization(auth, {environment: 'PROD', canRead: false, canCommand: true}).subscriptions).toEqual([]);
  expect(validateAuthorization({...auth, subscriptions: []}, {environment: 'PROD', canRead: false, canCommand: true}).commandTopic).toBe('private/command');
  const livePublish = jest.spyOn(LiveMQTTService.default, 'publish');
  jest.useFakeTimers();
  await expect(MQTTRepository.connect({gsmId: 'GSM-1001', association: {permissions: {canRead: false, canCommand: true}}})).resolves.toMatchObject({success: true, mock: true});
  expect(() => MQTTRepository.subscribe(['demo/telemetry'], () => {})).toThrow(/Read permission/);
  await jest.advanceTimersByTimeAsync(700);
  const command = MQTTRepository.publish({topic: 'demo/commands/authorized', payload: {}, association: mainActor});
  await jest.advanceTimersByTimeAsync(1300);
  await expect(command).resolves.toMatchObject({accepted: true, mock: true});
  expect(livePublish).not.toHaveBeenCalled();
  await MQTTRepository.disconnect();
  livePublish.mockRestore();
  jest.useRealTimers();
});

test('DEV, UAT and PROD API bases are explicit and overridable', () => {
  expect(getApiBaseUrl('DEV')).toMatch(/dev-api/);
  expect(getApiBaseUrl('UAT')).toMatch(/uat-api/);
  expect(getApiBaseUrl('PROD')).toMatch(/api\.example/);
  expect(getApiBaseUrl('UAT', 'https://uat.company.test/api/v1')).toBe('https://uat.company.test/api/v1');
});

test('application version label uses the installed version and build values', () => {
  expect(getVersionLabel()).toBe('Version 0.0.1 (1)');
});

test('API client attaches auth/request headers and clears sessions on unauthorized responses', async () => {
  const onUnauthorized = jest.fn();
  const fetchImpl = jest.fn(async (_url, options) => ({ok: false, status: 401, json: async () => ({code: 'TOKEN_EXPIRED'}) , headers: options.headers}));
  const client = createApiClient({baseUrl: 'https://api.example.test/api/v1', getToken: async () => 'temporary-token', fetchImpl, onUnauthorized});
  await expect(client.request('/users/me')).rejects.toMatchObject({status: 401, code: 'TOKEN_EXPIRED'});
  expect(fetchImpl.mock.calls[0][1].headers.Authorization).toBe('Bearer temporary-token');
  expect(fetchImpl.mock.calls[0][1].headers['X-Request-Id']).toMatch(/^mobile-/);
  expect(onUnauthorized).toHaveBeenCalledTimes(1);
});

test('API client normalizes service and network errors', async () => {
  for (const status of [403, 404, 422, 429, 500]) {
    const client = createApiClient({fetchImpl: async () => ({ok: false, status, json: async () => ({})})});
    await expect(client.request('/resource')).rejects.toMatchObject({status});
  }
  const offline = createApiClient({fetchImpl: async () => {throw new Error('offline');}});
  await expect(offline.request('/resource')).rejects.toMatchObject({code: 'NETWORK_ERROR'});
});

test('API request timeout aborts the fetch and returns a stable timeout code', async () => {
  jest.useFakeTimers();
  const client = createApiClient({fetchImpl: (_url, {signal}) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), {name: 'AbortError'})), {once: true}))});
  const pending = client.request('/slow-resource');
  const timeoutResult = pending.then(() => null, error => error);
  await Promise.resolve();
  await jest.advanceTimersByTimeAsync(API_TIMEOUT_MS + 1);
  expect(await timeoutResult).toMatchObject({code: 'TIMEOUT'});
  jest.useRealTimers();
});

test('live MQTT adapter restores scoped subscriptions and routes API topic kinds', async () => {
  const handlers = {};
  const client = {
    on: jest.fn((name, callback) => {handlers[name] = callback; return client;}),
    subscribe: jest.fn((_topics, _options, callback) => callback(null, [])),
    unsubscribe: jest.fn((_topics, callback) => callback(null)),
    publish: jest.fn((_topic, _body, _options, callback) => callback(null)),
    end: jest.fn(),
  };
  mqtt.connect.mockReturnValue(client);
  const auth = {brokerUrl: 'wss://broker.example.test/mqtt', clientId: 'test-client', username: 'temporary-user', password: 'temporary-secret', subscriptions: [{topic: 'machine/abc/state', kind: 'telemetry'}, {topic: 'machine/abc/alarm', kind: 'fault'}], commandTopic: 'machine/abc/cmd'};
  const received = [];
  const receive = event => received.push(event);
  const connecting = LiveMQTTService.connect(auth, {environment: 'PROD', onMessage: receive, canRead: true, canCommand: true});
  await Promise.resolve();
  await Promise.resolve();
  handlers.connect();
  await connecting;
  expect(mqtt.connect).toHaveBeenCalledWith(auth.brokerUrl, expect.objectContaining({username: auth.username, password: auth.password}));
  expect(client.subscribe).toHaveBeenCalledTimes(1);
  await LiveMQTTService.subscribe(receive, {canRead: true});
  expect(client.subscribe).toHaveBeenCalledTimes(1);
  handlers.message('machine/abc/alarm', {toString: () => '{"code":"X"}'});
  expect(received[0]).toMatchObject({kind: 'fault', data: {code: 'X'}, mock: false});
  handlers.reconnect();
  handlers.connect();
  expect(client.subscribe).toHaveBeenCalledTimes(2);
  await LiveMQTTService.unsubscribe();
  expect(client.unsubscribe).toHaveBeenCalledWith(['machine/abc/state', 'machine/abc/alarm'], expect.any(Function));
  await expect(LiveMQTTService.publish({topic: auth.commandTopic, payload: {example: true}, canCommand: true})).rejects.toThrow(/Live publishing is disabled/);
  expect(client.publish).not.toHaveBeenCalled();
  await expect(LiveMQTTService.publish({topic: auth.commandTopic, payload: {}, canCommand: false})).rejects.toThrow(/permission/);
  await LiveMQTTService.disconnect();
});

test('mock MQTT scopes subscriptions, reconnects, acknowledges commands and handles rejection/timeout', async () => {
  await expect(MQTTService.subscribe('#', () => {}, {canRead: true})).rejects.toThrow(/explicitly permitted/);
  await expect(MQTTService.publish({topic: 'demo/commands/authorized', payload: {}, canCommand: false})).rejects.toThrow(/permission/);
  jest.useFakeTimers();
  const statuses = [];
  const messages = [];
  await MQTTService.connect({onStatus: value => statuses.push(value), canRead: true, simulateFailure: true});
  await MQTTService.subscribe(['demo/telemetry', 'demo/faults'], event => messages.push(event), {canRead: true});
  await jest.advanceTimersByTimeAsync(2300);
  expect(statuses).toContain('RECONNECTING');
  expect(MQTTService.getConnectionStatus()).toBe('CONNECTED');
  expect(messages.some(event => event.kind === 'telemetry')).toBe(true);
  await jest.advanceTimersByTimeAsync(1500);
  expect(messages.some(event => event.kind === 'fault')).toBe(true);
  await MQTTService.disconnect();
  await MQTTService.connect({onStatus: value => statuses.push(value), canRead: true, simulateSubscriptionFailure: true});
  await jest.advanceTimersByTimeAsync(700);
  expect(MQTTService.getConnectionStatus()).toBe('SUBSCRIPTION_ERROR');
  await MQTTService.connect({onStatus: value => statuses.push(value), canRead: true});
  await jest.advanceTimersByTimeAsync(700);
  const ack = MQTTService.publish({topic: 'demo/commands/authorized', payload: {action: 'DEMO_PING'}, canCommand: true, timeoutMs: 60});
  await jest.advanceTimersByTimeAsync(70);
  await expect(ack).resolves.toMatchObject({accepted: true, mock: true});
  const rejected = MQTTService.publish({topic: 'demo/commands/authorized', payload: {}, canCommand: true, simulate: 'failure', timeoutMs: 60}).then(value => ({value}), error => ({error}));
  await jest.advanceTimersByTimeAsync(70);
  await expect(rejected).resolves.toMatchObject({error: {code: 'COMMAND_REJECTED'}});
  const timedOut = MQTTService.publish({topic: 'demo/commands/authorized', payload: {}, canCommand: true, simulate: 'timeout', timeoutMs: 60}).then(value => ({value}), error => ({error}));
  await jest.advanceTimersByTimeAsync(70);
  await expect(timedOut).resolves.toMatchObject({error: {code: 'COMMAND_TIMEOUT'}});
  await MQTTService.connect({onStatus: value => statuses.push(value), canRead: true});
  await jest.advanceTimersByTimeAsync(700);
  const disconnected = MQTTService.publish({topic: 'demo/commands/authorized', payload: {}, canCommand: true, timeoutMs: 5000}).then(value => ({value}), error => ({error}));
  await MQTTService.disconnect();
  await expect(disconnected).resolves.toMatchObject({error: {code: 'DISCONNECTED'}});
  jest.useRealTimers();
});
