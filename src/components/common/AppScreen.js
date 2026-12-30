import React from 'react';
import {StyleSheet, StatusBar} from 'react-native';
import {colors} from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const AppScreen = ({children, style, statusBarStyle = 'dark-content'}) => (
  <SafeAreaView style={[styles.screen, style]}>
    <StatusBar barStyle={statusBarStyle} backgroundColor={colors.background}/>
    {children}
  </SafeAreaView>
);
const styles = StyleSheet.create({screen: {flex: 1, backgroundColor: colors.background}});
export default AppScreen;
