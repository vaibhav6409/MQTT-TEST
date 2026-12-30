const encode = value => encodeURIComponent(String(value));

// API_BASE_URL does not include /api. Keep the common prefix here.
export const apiEndpoints = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    profile: '/api/auth/profile',
    refresh: '/api/auth/refresh',
    logout: '/api/auth/logout',
    addGsm: '/api/auth/add-gsm',
  },
  users: {
    me: '/api/users/me',
    machines: '/api/users/me/machines',
  },
  machines: {
    list: '/api/machines',
    byId: gsmId => `/api/machines/${encode(gsmId)}`,
    faults: gsmId => `/api/machines/${encode(gsmId)}/faults`,
    members: gsmId => `/api/machines/${encode(gsmId)}/members`,
    mqttConnection: gsmId => `/api/machines/${encode(gsmId)}/mqtt-connection`,
    mqttRefresh: gsmId => `/api/machines/${encode(gsmId)}/mqtt-refresh`,
    mqttDisconnect: gsmId => `/api/machines/${encode(gsmId)}/mqtt-disconnect`,
  },
  members: {
    byId: memberId => `/api/members/${encode(memberId)}`,
    getPermissions: memberId => `/api/members/${encode(memberId)}/permissions`,
    permissions: memberId => `/api/members/${encode(memberId)}/permissions`,
  },
};
