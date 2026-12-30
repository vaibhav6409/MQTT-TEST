export const MOCK_MQTT_TOPICS = {
  telemetry: 'demo/telemetry',
  faults: 'demo/faults',
  commands: 'demo/commands/authorized',
};
export const MOCK_MQTT_EVENTS = [
  {kind: 'telemetry', topic: MOCK_MQTT_TOPICS.telemetry, data: {UnitID: 'GSM-1001', DT: 'D12-12-2026T12:00:00', Variables: [{RYV: 437.8}, {YBV: 430.7}, {BRV: 427.4}, {RC: 0}, {YC: 0}, {BC: 0}, {BATV: 12.4}, {SIGP: 26}], FoultFlag: [{Uvflag: 0}, {Ovflag: 0}, {VLEDflag: 0}, {OVCflag: 0}, {UDCflag: 0}, {Cledflag: 0}, {Rsppflag: 0}, {Vsppflag: 0}, {Vsledflag: 0}, {Csppflag: 0}, {Statripflag: 0}, {Powoffflag: 0}, {Cablflag: 0}]}},
  {kind: 'fault', topic: MOCK_MQTT_TOPICS.faults, data: {FoultFlag: [{Uvflag: 0}, {Ovflag: 0}, {OVCflag: 0}]}},
];
export default MOCK_MQTT_EVENTS;
