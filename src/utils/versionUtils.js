import DeviceInfo from 'react-native-device-info';

export const getAppVersion = () => DeviceInfo.getVersion();
export const getBuildNumber = () => DeviceInfo.getBuildNumber();
export const getVersionLabel = () => `Version ${getAppVersion()} (${getBuildNumber()})`;
export default {getAppVersion, getBuildNumber, getVersionLabel};
