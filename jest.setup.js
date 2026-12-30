/* global jest */
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: async key => store.get(key) ?? null,
      setItem: async (key, value) => store.set(key, value),
      removeItem: async key => store.delete(key),
      getAllKeys: async () => Array.from(store.keys()),
      removeMany: async keys => keys.forEach(key => store.delete(key)),
      clear: async () => store.clear(),
    },
  };
});

jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => {
  const React = require('react');
  const {Text} = require('react-native');
  return ({name, ...props}) => React.createElement(Text, props, name);
});

jest.mock('mqtt', () => ({
  __esModule: true,
  default: {connect: jest.fn()},
}));

jest.mock('react-native-device-info', () => ({
  getVersion: () => '0.0.1',
  getBuildNumber: () => '1',
}));

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn(async () => false),
  setGenericPassword: jest.fn(async () => true),
  resetGenericPassword: jest.fn(async () => true),
}));
