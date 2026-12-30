import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import AppToast from './src/components/common/AppToast';

const App = () => (
  <SafeAreaProvider>
    <AppNavigator />
    <AppToast />
  </SafeAreaProvider>
);
export default App;
