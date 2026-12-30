import {Dimensions, PixelRatio} from 'react-native';

// Design reference is 375 x 812 logical points. Clamp scaling to keep layouts
// usable on compact Android phones and avoid excessive growth on tablets.
const REFERENCE_WIDTH = 375;
const REFERENCE_HEIGHT = 812;
const clamp = value => Math.max(0.85, Math.min(value, 1.2));

export const wp = value => value * clamp(Dimensions.get('window').width / REFERENCE_WIDTH);
export const hp = value => value * clamp(Dimensions.get('window').height / REFERENCE_HEIGHT);
export const normalizeFont = value => PixelRatio.roundToNearestPixel(value * clamp(Dimensions.get('window').width / REFERENCE_WIDTH));
export const isSmallDevice = () => Dimensions.get('window').width < 360 || Dimensions.get('window').height < 700;
export const getDeviceSize = () => {
  const {width, height} = Dimensions.get('window');
  return {width, height, isSmall: width < 360 || height < 700};
};
export const responsiveReference = {width: REFERENCE_WIDTH, height: REFERENCE_HEIGHT};
