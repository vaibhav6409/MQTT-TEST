const id = value => encodeURIComponent(String(value));
export const apiEndpoints = {
  auth: {register:'/auth/register',login:'/auth/login',profile:'/auth/profile',refresh:'/auth/refresh',logout:'/auth/logout',addGsm:'/auth/add-gsm'},
  gsm: {list:'/gsm-master/list'},
  gsmUsers: {
    list: gsmNumber => `/gsm-user/sub-users?gsmNumber=${encodeURIComponent(String(gsmNumber))}`,
    add:'/gsm-user/add-sub-user',
    update:'/gsm-user/update-sub-user',
    remove:'/gsm-user/delete-sub-user',
  },
  users: {me:'/users/me',machines:'/users/me/machines'},
  machines: {
    list:'/machines',byId:gsmId=>`/machines/${id(gsmId)}`,faults:gsmId=>`/machines/${id(gsmId)}/faults`,
    members:gsmId=>`/machines/${id(gsmId)}/members`,
    mqttConnection:gsmId=>`/machines/${id(gsmId)}/mqtt-connection`,
    mqttRefresh:gsmId=>`/machines/${id(gsmId)}/mqtt-refresh`,
    mqttDisconnect:gsmId=>`/machines/${id(gsmId)}/mqtt-disconnect`,
  },
  members:{byId:memberId=>`/members/${id(memberId)}`,permissions:memberId=>`/members/${id(memberId)}/permissions`},
};
