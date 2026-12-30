import {PermissionsAndroid, Platform} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Geolocation from '@react-native-community/geolocation';

const requestAndroidLocationPermission = async () => {
  if (Platform.OS !== 'android') return true;
  const permission = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  if (await PermissionsAndroid.check(permission)) return true;
  const result = await PermissionsAndroid.request(permission, {
    title: 'Allow location access',
    message: 'Your location coordinates are included with registration and login to associate this mobile session with its machine.',
    buttonPositive: 'Allow',
    buttonNegative: 'Not now',
  });
  return result === PermissionsAndroid.RESULTS.GRANTED;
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
    error => reject(new Error(error?.message || 'Unable to get your current location.')),
    {enableHighAccuracy: true, timeout: 15000, maximumAge: 60000},
  );
});

export const getRegistrationLocation = async () => {
  const granted = await requestAndroidLocationPermission();
  if (!granted) throw Object.assign(new Error('Location permission is required to continue. Enable location permission and try again.'), {code: 'LOCATION_PERMISSION_DENIED'});
  const enabled = await DeviceInfo.isLocationEnabled().catch(() => true);
  if (!enabled) throw Object.assign(new Error('Turn on device location and try again.'), {code: 'LOCATION_SERVICES_DISABLED'});
  return getPosition();
};

export default {getRegistrationLocation};
