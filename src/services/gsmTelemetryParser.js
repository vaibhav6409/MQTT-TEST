const FAULT_KEY = 'FoultFlag';

const flattenEntries = value => {
  if (Array.isArray(value)) return Object.assign({}, ...value.filter(item => item && typeof item === 'object'));
  return value && typeof value === 'object' ? value : {};
};

export const parseGsmTelemetry = packet => {
  const body = typeof packet === 'string' ? JSON.parse(packet) : packet;
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Telemetry packet must be a JSON object.');
  const variables = flattenEntries(body.Variables);
  const faultFlags = flattenEntries(body.FaultFlag ?? body[FAULT_KEY]);
  const fields = ['RYV', 'YBV', 'BRV', 'RC', 'YC', 'BC', 'BATV', 'SIGP'];
  const telemetry = Object.fromEntries(fields.map(key => [key, variables[key] ?? body[key] ?? null]));
  const hasTelemetry = fields.some(key => telemetry[key] !== null);
  const receivedAt = body.DT ?? null;
  return {
    unitId: body.UnitID ?? null,
    receivedAt,
    telemetry,
    faultFlags,
    hasTelemetry,
    motorStatus: {state: 'UNKNOWN', updatedAt: null},
  };
};

export const getActiveFaults = faultFlags => Object.entries(faultFlags || {})
  .filter(([, value]) => value === 1 || value === true || value === '1')
  .map(([name]) => name);

export default parseGsmTelemetry;
