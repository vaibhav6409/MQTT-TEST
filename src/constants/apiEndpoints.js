const encode = value => encodeURIComponent(String(value));
export const apiEndpoints = {
  auth: {register: '/auth/register', login: '/auth/login', refresh: '/auth/refresh', logout: '/auth/logout', profile: '/auth/profile', addGsm: '/auth/add-gsm'},
  users: {me: '/users/me', machines: '/users/me/machines'},
  machines: {
    list: '/machines',
    byId: gsmId => `/machines/${encode(gsmId)}`,
    faults: gsmId => `/machines/${encode(gsmId)}/faults`,
    members: gsmId => `/machines/${encode(gsmId)}/members`,
    mqttConnection: gsmId => `/machines/${encode(gsmId)}/mqtt-connection`,
    mqttRefresh: gsmId => `/machines/${encode(gsmId)}/mqtt-refresh`,
    mqttDisconnect: gsmId => `/machines/${encode(gsmId)}/mqtt-disconnect`,
  },
  members: {byId: memberId => `/members/${encode(memberId)}`, getPermissions: memberId => `/members/${encode(memberId)}/permissions`, permissions: memberId => `/members/${encode(memberId)}/permissions`},
};
