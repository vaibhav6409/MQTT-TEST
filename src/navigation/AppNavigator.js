import React, {useEffect, useState} from 'react';
import {BackHandler} from 'react-native';
import {AppLoader} from '../components/common';
import {useAuth} from '../hooks/useAuth';
import * as MQTTService from '../repositories/MQTTRepository';
import DashboardScreen from '../screens/DashboardScreen';
import MemberManagementScreen from '../screens/Members/MemberManagementScreen';
import MachineDetailsScreen from '../screens/Machine/MachineDetailsScreen';
import MachineSettingsScreen from '../screens/Machine/MachineSettingsScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import SplashScreen from '../screens/SplashScreen';
import {getRegistrationLocation} from '../services/LocationService';

const AppNavigator = () => {
  const {session, restoring, signIn, signUp, signOut} = useAuth();
  const [route, setRoute] = useState('Login');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [locationReady, setLocationReady] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    let active = true;
    getRegistrationLocation({permissionOnly: true})
      .then(() => active && setLocationReady(true))
      .catch(error => {if (active) {setLocationError(error.message || 'Location permission is required.'); setLocationReady(true);}});
    return () => {active = false;};
  }, []);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route === 'Register') {setRoute('Login'); return true;}
      if (session && route !== 'Dashboard') {setRoute('Dashboard'); return true;}
      return false;
    });
    return () => back.remove();
  }, [route, session]);

  const authenticate = async (mode, values) => {
    setAuthBusy(true); setAuthError(''); setLocationError('');
    try {
      const location = await getRegistrationLocation();
      const credentials = {...values, location};
      if (mode === 'register') await signUp(credentials);
      else await signIn(credentials);
      setRoute('Dashboard');
    } catch (error) {
      if (error?.code === 'LOCATION_PERMISSION_DENIED' || error?.code === 'LOCATION_SERVICES_DISABLED') setLocationError(error.message);
      else setAuthError(error.message || 'Unable to continue. Please try again.');
    } finally {setAuthBusy(false);}
  };
  const logout = async () => {
    try {await MQTTService.disconnect(session?.machine?.id);}
    catch (error) {if (__DEV__) console.warn('MQTT cleanup failed during logout', error?.message || error);}
    await signOut(); setRoute('Login');
  };

  if (restoring) return <SplashScreen message="Restoring secure session"/>;
  if (!locationReady) return <SplashScreen message="Checking location permission"/>;
  if (!session) {
    const shared = {busy: authBusy, error: authError, locationError, onClearError: () => {setAuthError(''); setLocationError('');}};
    return route === 'Register'
      ? <RegisterScreen {...shared} onBack={() => {setRoute('Login'); setAuthError('');}} onSubmit={values => authenticate('register', values)}/>
      : <LoginScreen {...shared} onRegister={() => {setRoute('Register'); setAuthError('');}} onSubmit={values => authenticate('login', values)}/>;
  }
  if (route === 'Members') return <MemberManagementScreen session={session} onBack={() => setRoute('Dashboard')}/>;
  if (route === 'Machine') return <MachineDetailsScreen session={session} onBack={() => setRoute('Dashboard')}/>;
  if (route === 'MachineSettings') return <MachineSettingsScreen session={session} onBack={() => setRoute('Dashboard')}/>;
  if (route === 'Settings') return <SettingsScreen onBack={() => setRoute('Dashboard')} onLogout={logout}/>;
  if (route === 'Profile') return <ProfileScreen session={session} onBack={() => setRoute('Dashboard')}/>;
  return <DashboardScreen session={session} onLogout={logout}
    onMembers={() => setRoute('Members')} onMachineDetails={() => setRoute('Machine')}
    onMachineSettings={() => setRoute('MachineSettings')} onProfile={() => setRoute('Profile')}
    onSettings={() => setRoute('Settings')}/>;
};
export default AppNavigator;
