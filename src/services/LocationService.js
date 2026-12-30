import {PermissionsAndroid, Platform} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import DeviceInfo from 'react-native-device-info';

const requestAndroidLocationPermission = async () => {
  if (Platform.OS !== 'android') return true;
  const fine = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  const coarse = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
  if (await PermissionsAndroid.check(fine) || await PermissionsAndroid.check(coarse)) return true;
  const result = await PermissionsAndroid.requestMultiple([coarse, fine]);
  return result[fine] === PermissionsAndroid.RESULTS.GRANTED || result[coarse] === PermissionsAndroid.RESULTS.GRANTED;
};

const getPosition = () => new Promise((resolve, reject) => {
  const geolocation = Geolocation;
  if (!geolocation?.getCurrentPosition) {
    reject(new Error('Location services are not available on this device.'));
    return;
  }
  geolocation.getCurrentPosition(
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
