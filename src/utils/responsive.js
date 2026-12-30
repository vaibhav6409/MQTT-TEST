import {Dimensions, PixelRatio} from 'react-native';
import {widthPercentageToDP, heightPercentageToDP} from 'react-native-responsive-screen';

// Percentage-based sizing uses the requested responsive-screen package. The
// existing design tokens remain clamped so very small/large devices stay usable.
const REFERENCE_WIDTH = 375;
const REFERENCE_HEIGHT = 812;
const clamp = value => Math.max(0.85, Math.min(value, 1.2));
const toPercent = (value, base) => `${(value / base) * 100}%`;
export const wp = value => {
  const scaled = widthPercentageToDP(toPercent(value, REFERENCE_WIDTH));
  return Math.min(value * 1.2, Math.max(value * 0.85, scaled));
};
export const hp = value => {
  const scaled = heightPercentageToDP(toPercent(value, REFERENCE_HEIGHT));
  return Math.min(value * 1.2, Math.max(value * 0.85, scaled));
};
export const normalizeFont = value => PixelRatio.roundToNearestPixel(value * clamp(Dimensions.get('window').width / REFERENCE_WIDTH));
export const isSmallDevice = () => Dimensions.get('window').width < 360 || Dimensions.get('window').height < 700;
export const getDeviceSize = () => {
  const {width, height} = Dimensions.get('window');
  return {width, height, isSmall: width < 360 || height < 700};
};
export const responsiveReference = {width: REFERENCE_WIDTH, height: REFERENCE_HEIGHT};
