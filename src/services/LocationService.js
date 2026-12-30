import {PermissionsAndroid, Platform} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Geolocation from '@react-native-community/geolocation';

const requestAndroidLocationPermission = async () => {
  if (Platform.OS !== 'android') return true;
  const fine = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  const coarse = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
  if (await PermissionsAndroid.check(fine) || await PermissionsAndroid.check(coarse)) return true;
  const result = await PermissionsAndroid.requestMultiple([coarse, fine], {
    title: 'Allow location access',
    message: 'Location is used to associate this mobile session with your GSM machine.',
    buttonPositive: 'Continue',
    buttonNegative: 'Not now',
  });
  return result[fine] === PermissionsAndroid.RESULTS.GRANTED || result[coarse] === PermissionsAndroid.RESULTS.GRANTED;
};

export const requestLocationPermission = async () => {
  const granted = await requestAndroidLocationPermission();
  if (!granted) throw Object.assign(new Error('Location permission is required. Allow location access in Settings to continue.'), {code: 'LOCATION_PERMISSION_DENIED'});
  if (Platform.OS === 'ios') {
    if (typeof Geolocation.requestAuthorization === 'function') Geolocation.requestAuthorization();
    else await getPosition();
  }
  const enabled = await DeviceInfo.isLocationEnabled().catch(() => true);
  if (!enabled) throw Object.assign(new Error('Turn on device location and try again.'), {code: 'LOCATION_SERVICES_DISABLED'});
  return true;
};

const getPosition = () => new Promise((resolve, reject) => {
  if (!Geolocation?.getCurrentPosition) {
    reject(new Error('Location services are not available on this device.'));
    return;
  }
  Geolocation.getCurrentPosition(
    position => resolve({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : null,
      capturedAt: new Date(position.timestamp || Date.now()).toISOString(),
    }),
    error => reject(Object.assign(new Error(error?.message || 'Unable to get your current location.'), {code: 'LOCATION_UNAVAILABLE'})),
    {enableHighAccuracy: true, timeout: 15000, maximumAge: 60000},
  );
});

export const getRegistrationLocation = async ({permissionOnly = false} = {}) => {
  await requestLocationPermission();
  if (permissionOnly) return null;
  return getPosition();
};
export default {requestLocationPermission, getRegistrationLocation};
