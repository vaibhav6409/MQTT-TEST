import * as Keychain from 'react-native-keychain';

const SERVICE = 'com.mqtttester.session';
export const saveSession = async session => {
  try {
    await Keychain.setGenericPassword('session', JSON.stringify(session), {service: SERVICE});
    return true;
  } catch (error) {
    if (__DEV__) console.warn('Secure session storage unavailable', error?.message || error);
    return false;
  }
};
export const readSession = async () => {
  try {
    const credentials = await Keychain.getGenericPassword({service: SERVICE});
    return credentials ? JSON.parse(credentials.password) : null;
  } catch (error) {
    if (__DEV__) console.warn('Secure session read failed', error?.message || error);
    return null;
  }
};
export const clearSession = async () => {
  try { await Keychain.resetGenericPassword({service: SERVICE}); return true; }
  catch (error) { if (__DEV__) console.warn('Secure session clear failed', error?.message || error); return false; }
};
