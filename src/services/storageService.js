import AsyncStorage from '@react-native-async-storage/async-storage';

const reportStorageError = (operation, error) => {
  if (__DEV__) console.warn(`Storage ${operation} failed`, error?.message || error);
};

export const setItem = async (key, value) => {
  try { await AsyncStorage.setItem(key, String(value)); return true; }
  catch (error) { reportStorageError('write', error); return false; }
};
export const getItem = async key => {
  try { return await AsyncStorage.getItem(key); }
  catch (error) { reportStorageError('read', error); return null; }
};
export const removeItem = async key => {
  try { await AsyncStorage.removeItem(key); return true; }
  catch (error) { reportStorageError('remove', error); return false; }
};
export const clearStorage = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter(key => key.startsWith('@gsm-controller/'));
    if (appKeys.length) await AsyncStorage.removeMany(appKeys);
    return true;
  }
  catch (error) { reportStorageError('clear', error); return false; }
};
export const setObject = async (key, value) => {
  try { return await setItem(key, JSON.stringify(value)); }
  catch (error) { reportStorageError('serialize', error); return false; }
};
export const getObject = async key => {
  const value = await getItem(key);
  if (value == null) return null;
  try { return JSON.parse(value); }
  catch (error) { reportStorageError('parse', error); await removeItem(key); return null; }
};

export default {setItem, getItem, removeItem, clearStorage, setObject, getObject};
