import {PermissionsAndroid, Platform} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Geolocation from '@react-native-community/geolocation';

const locationError = (code, message) => Object.assign(new Error(message), {code});

const requestAndroidLocationPermission = async () => {
  if (Platform.OS !== 'android') return true;
  const fine = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  const coarse = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
  const [hasFine, hasCoarse] = await Promise.all([PermissionsAndroid.check(fine), PermissionsAndroid.check(coarse)]);
  if (hasFine || hasCoarse) return true;
  const result = await PermissionsAndroid.requestMultiple([coarse, fine], {
    title: 'Allow location access',
    message: 'Your current location is attached to the login or registration request to identify the GSM machine session.',
    buttonPositive: 'Allow location',
    buttonNegative: 'Not now',
  });
  return result[fine] === PermissionsAndroid.RESULTS.GRANTED || result[coarse] === PermissionsAndroid.RESULTS.GRANTED;
};

export const requestLocationPermission = async () => {
  const granted = await requestAndroidLocationPermission();
  if (!granted) throw locationError('LOCATION_PERMISSION_DENIED', 'Location permission is required. Allow location access in Settings to continue.');
  if (Platform.OS === 'ios' && typeof Geolocation.requestAuthorization === 'function') {
    await new Promise(resolve => {
      try { Geolocation.requestAuthorization(); resolve(); } catch (error) { resolve(); }
    });
  }
  const enabled = await DeviceInfo.isLocationEnabled().catch(() => true);
  if (!enabled) throw locationError('LOCATION_SERVICES_DISABLED', 'Turn on device Location/GPS and try again.');
  return true;
};

const readPosition = options => new Promise((resolve, reject) => {
  Geolocation.getCurrentPosition(
    position => resolve({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : null,
      capturedAt: new Date(position.timestamp || Date.now()).toISOString(),
    }),
    error => reject(error),
    options,
  );
});

const getPosition = async () => {
  if (!Geolocation?.getCurrentPosition) throw locationError('LOCATION_UNAVAILABLE', 'Location services are not available on this device.');
  // First try a fresh GPS/network fix. If GPS is slow indoors, fall back to a
  // network/coarse fix rather than failing registration after one timeout.
  try {
    return await readPosition({enableHighAccuracy: true, timeout: 20000, maximumAge: 120000});
  } catch (firstError) {
    try {
      return await readPosition({enableHighAccuracy: false, timeout: 25000, maximumAge: 300000});
    } catch (secondError) {
      const timedOut = firstError?.code === 3 || secondError?.code === 3;
      throw locationError(timedOut ? 'LOCATION_TIMEOUT' : 'LOCATION_UNAVAILABLE', timedOut
        ? 'Could not get a location fix. Turn on GPS, move near a window or outdoors, and try again.'
        : 'Unable to read your location. Check location permission and device settings, then try again.');
    }
  }
};

export const getRegistrationLocation = async () => {
  await requestLocationPermission();
  return getPosition();
};
export default {requestLocationPermission, getRegistrationLocation};
