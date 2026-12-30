import React, {useEffect, useState} from 'react';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {
  connectMQTT,
  disconnectMQTT,
  MQTT_DATA_TOPIC,
} from './src/mqtt/mqttService';

const DEFAULT_VARIABLES = {
  RYV: {value: '--', unit: 'Volt'},
  YBV: {value: '--', unit: 'Volt'},
  BRV: {value: '--', unit: 'Volt'},

  RC: {value: '--', unit: 'Amp'},
  YC: {value: '--', unit: 'Amp'},
  BC: {value: '--', unit: 'Amp'},

  BATV: {value: '--', unit: 'Volt'},
  SIGP: {value: '--', unit: 'Percentage'},
};

function App() {
  const [connected, setConnected] = useState(false);

  const [error, setError] = useState('');

  // ==========================================
  // MACHINE INFO
  // ==========================================

  const [machine, setMachine] = useState({
    functionName: '--',
    deviceId: '--',
    dt: '--',
    imei: '--',
    timestamp: '--',
    status: '--',
  });

  // ==========================================
  // VARIABLES
  // ==========================================

  const [variables, setVariables] = useState(
    DEFAULT_VARIABLES,
  );

  // ==========================================
  // MQTT
  // ==========================================

  useEffect(() => {
    connectMQTT({
      onConnected: () => {
        console.log('APP MQTT CONNECTED');

        setConnected(true);
        setError('');
      },

      onMessage: ({topic, data}) => {
        console.log('APP MQTT DATA:', topic, data);

        if (topic !== MQTT_DATA_TOPIC) {
          return;
        }
        

        if (!data || typeof data !== 'object') {
          return;
        }

        // if (data.IMEI !== "123456789012345") {
        //   return;
        // }

        // ========================================
        // MACHINE INFORMATION
        // ========================================

        setMachine({
          functionName:
            data.FunctionName ?? '--',

          deviceId:
            data.DeviceID ?? '--',

          dt:
            data.DT ?? '--',

          imei:
            data.IMEI ?? '--',

          timestamp:
            data.TS ?? '--',

          status:
            data.Status ?? '--',
        });

        // ========================================
        // VARIABLES
        // ========================================

        if (Array.isArray(data.Variables)) {
          setVariables(prev => {
            const updated = {...prev};

            data.Variables.forEach(item => {
              if (!item || typeof item !== 'object') {
                return;
              }

              /*
               * Client format:
               *
               * {
               *   "RYV": "Var1",
               *   "Value": 12.42,
               *   "Unit": "Volt"
               * }
               *
               * We find the variable name by taking
               * the key other than Value and Unit.
               */

              const variableKey = Object.keys(item).find(
                key =>
                  key !== 'Value' &&
                  key !== 'Unit',
              );

              if (!variableKey) {
                return;
              }

              // Remove accidental spaces from keys
              const key = variableKey.trim();

              updated[key] = {
                value:
                  item.Value !== undefined
                    ? item.Value
                    : '--',

                unit:
                  item.Unit !== undefined
                    ? item.Unit
                    : '',
              };
            });

            return updated;
          });
        }else {
          setVariables(DEFAULT_VARIABLES);
        }
      },

      onError: mqttError => {
        console.log(
          'APP MQTT ERROR:',
          mqttError,
        );

        setError(
          mqttError?.message ||
            'MQTT Error',
        );
      },

      onConnectionLost: () => {
        console.log(
          'APP MQTT CONNECTION LOST',
        );

        setConnected(false);
      },
    });

    return () => {
      disconnectMQTT();
    };
  }, []);

  // ==========================================
  // VARIABLE HELPER
  // ==========================================

  const getVariable = name => {
    return (
      variables[name] || {
        value: '--',
        unit: '',
      }
    );
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={
          styles.content
        }
        showsVerticalScrollIndicator={false}>
        
        {/* HEADER */}

        <View style={styles.header}>
          <Text style={styles.title}>
            GSM MOTOR CONTROLLER
          </Text>

          <View style={styles.connectionRow}>
            <View
              style={[
                styles.connectionDot,
                {
                  backgroundColor: connected
                    ? '#22C55E'
                    : '#EF4444',
                },
              ]}
            />

            <Text style={styles.connectionText}>
              {connected
                ? 'MQTT Connected'
                : 'MQTT Disconnected'}
            </Text>
          </View>
        </View>

        {/* MACHINE INFO */}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Machine Information
          </Text>

          <InfoRow
            label="Function"
            value={machine.functionName}
          />

          <InfoRow
            label="Device ID"
            value={machine.deviceId}
          />

          <InfoRow
            label="IMEI"
            value={machine.imei}
          />

          <InfoRow
            label="Device Type"
            value={machine.dt}
          />

          <InfoRow
            label="Timestamp"
            value={machine.timestamp}
          />

          <InfoRow
            label="Status"
            value={machine.status}
          />
        </View>

        {/* VOLTAGE */}

        <Text style={styles.sectionTitle}>
          Voltage
        </Text>

        <View style={styles.grid}>
          <VariableCard
            label="RYV"
            variable={getVariable('RYV')}
          />

          <VariableCard
            label="YBV"
            variable={getVariable('YBV')}
          />

          <VariableCard
            label="BRV"
            variable={getVariable('BRV')}
          />
        </View>

        {/* CURRENT */}

        <Text style={styles.sectionTitle}>
          Current
        </Text>

        <View style={styles.grid}>
          <VariableCard
            label="RC"
            variable={getVariable('RC')}
          />

          <VariableCard
            label="YC"
            variable={getVariable('YC')}
          />

          <VariableCard
            label="BC"
            variable={getVariable('BC')}
          />
        </View>

        {/* OTHER */}

        <Text style={styles.sectionTitle}>
          Other
        </Text>

        <View style={styles.grid}>
          <VariableCard
            label="BATV"
            variable={getVariable('BATV')}
          />

          <VariableCard
            label="SIGP"
            variable={getVariable('SIGP')}
          />
        </View>

        {/* TOPIC */}

        <View style={styles.topicCard}>
          <Text style={styles.topicTitle}>
            MQTT Topic
          </Text>

          <Text style={styles.topicText}>
            {MQTT_DATA_TOPIC}
          </Text>
        </View>

        {/* ERROR */}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {error}
            </Text>
          </View>
        ) : null}

        {!connected ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" />

            <Text style={styles.loadingText}>
              Waiting for MQTT connection...
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// ==========================================
// INFO ROW
// ==========================================

const InfoRow = ({label, value}) => {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>
        {label}
      </Text>

      <Text style={styles.infoValue}>
        {String(value)}
      </Text>
    </View>
  );
};

// ==========================================
// VARIABLE CARD
// ==========================================

const VariableCard = ({
  label,
  variable,
}) => {
  return (
    <View style={styles.variableCard}>
      <Text style={styles.variableLabel}>
        {label}
      </Text>

      <Text style={styles.variableValue}>
        {String(variable.value)}
      </Text>

      <Text style={styles.variableUnit}>
        {variable.unit}
      </Text>
    </View>
  );
};

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  content: {
    padding: 18,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginBottom: 18,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: '#111827',
  },

  connectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  connectionDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 7,
  },

  connectionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,

    elevation: 3,

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,

    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },

  infoValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '700',
    maxWidth: '60%',
    textAlign: 'right',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  variableCard: {
    width: '31.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,

    elevation: 2,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,

    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  variableLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 5,
  },

  variableValue: {
    fontSize: 23,
    fontWeight: '800',
    color: '#111827',
  },

  variableUnit: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 3,
  },

  topicCard: {
    backgroundColor: '#E8F1FF',
    borderRadius: 12,
    padding: 14,
    marginTop: 4,
  },

  topicTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 5,
  },

  topicText: {
    fontSize: 12,
    color: '#1E40AF',
  },

  errorBox: {
    marginTop: 15,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },

  loadingBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },

  loadingText: {
    marginLeft: 8,
    fontSize: 13,
    color: '#64748B',
  },
});

export default App;