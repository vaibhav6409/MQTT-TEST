export const CLIENT_IDENTITIES = Object.freeze(['MAIN', 'SUB1', 'SUB2', 'SUB3', 'SUB4']);
export const SUB_CLIENT_IDENTITIES = Object.freeze(CLIENT_IDENTITIES.slice(1));

export const CLIENT_IDENTITY_LABELS = Object.freeze({
  MAIN: 'Main user',
  SUB1: 'First sub user',
  SUB2: 'Second sub user',
  SUB3: 'Third sub user',
  SUB4: 'Fourth sub user',
});

export const isClientIdentity = identity => CLIENT_IDENTITIES.includes(identity);

export const getNextSubClientIdentity = (associations, gsmId) => {
  const assigned = new Set(associations.filter(item => item.gsmId === gsmId).map(item => item.clientIdentity));
  return SUB_CLIENT_IDENTITIES.find(identity => !assigned.has(identity)) || null;
};
