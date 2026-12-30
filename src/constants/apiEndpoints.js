const id = value => encodeURIComponent(String(value));

// Keep endpoint paths short. The common server URL and /api prefix are in apiConfig.js.
export const apiEndpoints = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    profile: '/auth/profile',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    addGsm: '/auth/add-gsm',
  },
  users: {
    me: '/users/me',
    machines: '/users/me/machines',
  },
  machines: {
    list: '/machines',
    byId: gsmId => `/machines/${id(gsmId)}`,
    faults: gsmId => `/machines/${id(gsmId)}/faults`,
    members: gsmId => `/machines/${id(gsmId)}/members`,
    mqttConnection: gsmId => `/machines/${id(gsmId)}/mqtt-connection`,
    mqttRefresh: gsmId => `/machines/${id(gsmId)}/mqtt-refresh`,
    mqttDisconnect: gsmId => `/machines/${id(gsmId)}/mqtt-disconnect`,
  },
  members: {
    byId: memberId => `/members/${id(memberId)}`,
    permissions: memberId => `/members/${id(memberId)}/permissions`,
  },
};
