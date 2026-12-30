// Broker endpoints and temporary credentials are supplied by the API at runtime.
export const MQTT_CONNECTION_POLICY = {
  productionProtocol: 'wss:',
  rejectWildcardTopics: true,
  credentials: 'server-issued-short-lived',
};
export default MQTT_CONNECTION_POLICY;
