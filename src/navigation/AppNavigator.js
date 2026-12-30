import React, {useEffect, useState} from 'react';
import {BackHandler} from 'react-native';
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
import AuthenticatedScreen from '../screens/AuthenticatedScreen';
import {getRegistrationLocation, requestLocationPermission} from '../services/LocationService';
import {showToast} from '../common/toast';

const LOCATION_CACHE_AGE_MS = 2 * 60 * 1000;
const AppNavigator = () => {
  const {session, restoring, signIn, signUp, signOut} = useAuth();
  const [route, setRoute] = useState('Login');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [locationReady, setLocationReady] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    let active = true;
    const initializeLocation = async () => {
      try {
        await requestLocationPermission();
        if (!active) return;
        setLocationReady(true);
        // Capture coordinates as the app opens, not only after the form is sent.
        getRegistrationLocation().then(current => {
          if (active) {setLocation(current); setLocationError('');}
        }).catch(error => {
          if (!active) return;
          setLocationError(error.message);
          showToast.info('Location not ready', error.message);
        });
      } catch (error) {
        if (!active) return;
        setLocationError(error.message || 'Location permission is required.');
        setLocationReady(true);
        showToast.error('Location access needed', error.message);
      }
    };
    initializeLocation();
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
      const cachedIsFresh = location?.capturedAt && Date.now() - Date.parse(location.capturedAt) < LOCATION_CACHE_AGE_MS;
      const currentLocation = cachedIsFresh ? location : await getRegistrationLocation();
      setLocation(currentLocation);
      if (mode === 'register') await signUp({...values, location: currentLocation});
      else await signIn({...values, location: currentLocation});
      showToast.success(mode === 'register' ? 'Account created' : 'Welcome back', 'Location verified successfully.');
      setRoute('Dashboard');
    } catch (error) {
      if (String(error?.code || '').startsWith('LOCATION_')) {
        setLocationError(error.message);
        showToast.error('Unable to get location', error.message);
      } else {
        setAuthError(error.message || 'Unable to continue. Please try again.');
        showToast.error(mode === 'register' ? 'Registration failed' : 'Sign in failed', error.message);
      }
    } finally {setAuthBusy(false);}
  };
  const logout = async () => {
    try {await MQTTService.disconnect(session?.machine?.id);}
    catch (error) {if (__DEV__) console.warn('MQTT cleanup failed during logout', error?.message || error);}
    await signOut(); setRoute('Login'); showToast.info('Signed out', 'Your session has been closed.');
  };

  if (restoring) return <SplashScreen message="Restoring secure session"/>;
  if (!locationReady) return <SplashScreen message="Preparing location access"/>;
  if (!session) {
    const shared = {busy: authBusy, error: authError, locationError, locationReady: Boolean(location), onClearError: () => {setAuthError(''); setLocationError('');}};
    return route === 'Register'
      ? <RegisterScreen {...shared} onBack={() => {setRoute('Login'); setAuthError('');}} onSubmit={values => authenticate('register', values)}/>
      : <LoginScreen {...shared} onRegister={() => {setRoute('Register'); setAuthError('');}} onSubmit={values => authenticate('login', values)}/>;
  }
  if (!session.machine || !session.association || !session.user) return <AuthenticatedScreen session={session} onLogout={logout}/>;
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
