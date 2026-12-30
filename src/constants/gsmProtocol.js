export const GSM_SETTING_SECTIONS = Object.freeze([
  {title: 'Device Information', fields: ['MQTT_SEAT_FW_NO', 'MQTT_SEAT_IMEI_NO', 'MQTT_SEAT_COMPANY_NO', 'MQTT_SEAT_SERVICE_NO', 'MQTT_SEAT_MAS_P_NO', 'MQTT_SEAT_SUB_A_NO', 'MQTT_SEAT_SUB_B_NO', 'MQTT_SEAT_SUB_C_NO', 'MQTT_SEAT_SUB_D_NO', 'MQTT_SEAT_PHONE_NO']},
  {title: 'SIM Information', fields: ['MQTT_SEAT_IMSI_NO', 'MQTT_SEAT_ICCID_NO', 'MQTT_SEAT_SIM_USE_NAME', 'MQTT_SEAT_SIM_USE_PASS', 'MQTT_SEAT_SIM_APN_NAME', 'MQTT_SEAT_SIM_APN_PASS', 'MQTT_SEAT_SIM_OPT_NAME', 'MQTT_SEAT_PDP_CONTEXT']},
  {title: 'System Settings', fields: ['MQTT_SEAT_UFS_ERASED', 'MQTT_SEAT_SMS_LANGUAGE', 'MQTT_SEAT_AM_SWITCH', 'MQTT_SEAT_CABLE_ON']},
  {title: 'Motor Settings', fields: ['MQTT_SEAT_MOTOR_ON']},
  {title: 'Overload Protection', fields: ['MQTT_SEAT_OL_ON', 'MQTT_SEAT_OLA', 'MQTT_SEAT_OLTD']},
  {title: 'No Load Protection', fields: ['MQTT_SEAT_NL_ON', 'MQTT_SEAT_NLA', 'MQTT_SEAT_NLTD']},
  {title: 'No Load Reset', fields: ['MQTT_SEAT_NL_RST_ON', 'MQTT_SEAT_NL_RST_PW', 'MQTT_SEAT_NL_RST_HH', 'MQTT_SEAT_NL_RST_MM']},
]);

// json.c includes an SUB_E phone slot, but this app's confirmed product rule
// supports only SUB1-SUB4, so SUB_E is intentionally excluded.
export const GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED = false;

// These command tokens and values are copied from json.c. Numeric enum values,
// unit/client identifiers and the production topic must be confirmed by API/device teams.
export const MOTOR_COMMANDS = Object.freeze({
  ON: {commandType: 'MOTOR_CMD', commandData: 'onmotor'},
  OFF: {commandType: 'MOTOR_OFF', commandData: 'offmotor'},
});

export const buildMotorCommand = ({action, unitId, mobile, clientId, functionName, timestamp = new Date().toISOString()}) => {
  const command = MOTOR_COMMANDS[action];
  if (!command) throw new Error('Unsupported motor action.');
  if (!unitId || !mobile || clientId == null || functionName == null) throw new Error('Confirmed GSM unit, client ID and protocol function ID are required before sending a live command.');
  return {
    FunctionName: functionName,
    UnitID: unitId,
    Username: '',
    Password: '',
    DT: timestamp,
    DataType: 'MobileClientCmd',
    Variables: [{ClintID: clientId}, {Phno: mobile}],
    CmdType: ['MoterCmd', [{ComandType: command.commandType, ComandData: command.commandData}]],
  };
};
