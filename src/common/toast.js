import Toast from 'react-native-toast-message';

export const showToast = {
  success: (message, description) => Toast.show({type: 'success', text1: message, text2: description, visibilityTime: 2600}),
  error: (message, description) => Toast.show({type: 'error', text1: message || 'Something went wrong', text2: description, visibilityTime: 3600}),
  info: (message, description) => Toast.show({type: 'info', text1: message, text2: description, visibilityTime: 2800}),
  hide: () => Toast.hide(),
};

export default showToast;
