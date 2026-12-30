// Compatibility exports for older callers. Live MQTT requires temporary,
// scoped credentials issued by the API; the default implementation is mocked.
import MQTTService from './MQTTService';
import {MOCK_MQTT_TOPICS} from '../mock/data/mqtt.mock';

export const MQTT_DATA_TOPIC = MOCK_MQTT_TOPICS.telemetry;

export const connectMQTT = ({onConnected, onMessage, onError, onConnectionLost, onStatus}) => {
  MQTTService.connect({
    onStatus: state => {
      onStatus?.(state);
      if (state === 'CONNECTED') onConnected?.();
      if (state === 'DISCONNECTED') onConnectionLost?.();
    },
  }).then(() => MQTTService.subscribe([MOCK_MQTT_TOPICS.telemetry], onMessage)).catch(onError);
};
export const disconnectMQTT = () => MQTTService.disconnect();
