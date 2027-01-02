import React,{useEffect,useState} from 'react';
import {BackHandler} from 'react-native';
import {useAuth} from '../hooks/useAuth';
import * as MQTTService from '../repositories/MQTTRepository';
import DashboardScreen from '../screens/DashboardScreen';
import MemberManagementScreen from '../screens/Members/MemberManagementScreen';
import AddSubUserScreen from '../screens/Members/AddSubUserScreen';
import MachineDetailsScreen from '../screens/Machine/MachineDetailsScreen';
import MachineSettingsScreen from '../screens/Machine/MachineSettingsScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import GsmSelectionScreen from '../screens/GsmSelectionScreen';
import AddGsmDeviceScreen from '../screens/AddGsmDeviceScreen';
import SplashScreen from '../screens/SplashScreen';
import {getRegistrationLocation,requestLocationPermission} from '../services/LocationService';
import {showToast} from '../common/toast';

const LOCATION_CACHE_AGE_MS=2*60*1000;
const AppNavigator=()=>{
 const {session,restoring,signIn,signUp,signOut}=useAuth();
 const [route,setRoute]=useState('Login'),[activeMachine,setActiveMachine]=useState(null),[membersReturnRoute,setMembersReturnRoute]=useState('Dashboard');
 const [authBusy,setAuthBusy]=useState(false),[authError,setAuthError]=useState('');
 const [locationReady,setLocationReady]=useState(false),[location,setLocation]=useState(null),[locationError,setLocationError]=useState('');
 useEffect(()=>{
  let active=true;
  const initialize=async()=>{try{await requestLocationPermission();if(!active)return;setLocationReady(true);getRegistrationLocation().then(value=>{if(active){setLocation(value);setLocationError('');}}).catch(error=>{if(active)setLocationError(error.message);});}catch(error){if(active){setLocationError(error.message||'Location permission is required.');setLocationReady(true);}}};
  initialize();return()=>{active=false;};
 },[]);
 useEffect(()=>{
  const back=BackHandler.addEventListener('hardwareBackPress',()=>{
   if(route==='Register'){setRoute('Login');return true;}
   if(route==='AddGsm'){setRoute('GsmSelection');return true;}
   if(activeMachine&&route==='AddMember'){setRoute('Members');return true;}\n   if(activeMachine&&route==='Members'&&membersReturnRoute==='GsmSelection'){setActiveMachine(null);setRoute('GsmSelection');return true;}
   if(activeMachine&&route!=='Dashboard'){setRoute('Dashboard');return true;}
   if(activeMachine&&route==='Dashboard'){setActiveMachine(null);setRoute('GsmSelection');return true;}
   return false;
  });return()=>back.remove();
 },[route,activeMachine]);
 const authenticate=async(mode,values)=>{
  setAuthBusy(true);setAuthError('');setLocationError('');
  try{
   const fresh=location?.capturedAt&&Date.now()-Date.parse(location.capturedAt)<LOCATION_CACHE_AGE_MS;
   const current=fresh?location:await getRegistrationLocation();setLocation(current);
   if(mode==='register')await signUp({...values,location:current});else await signIn({...values,location:current});
   setActiveMachine(null);setRoute('GsmSelection');
   showToast.success(mode==='register'?'Account created':'Welcome back','Select a GSM device to continue.');
  }catch(error){
   if(String(error?.code||'').startsWith('LOCATION_')){setLocationError(error.message);showToast.error('Unable to get location',error.message);}
   else{setAuthError(error.message||'Unable to continue. Please try again.');showToast.error(mode==='register'?'Registration failed':'Sign in failed',error.message);}
  }finally{setAuthBusy(false);}
 };
 const logout=async()=>{
  try{await MQTTService.disconnect(activeMachine?.machine?.id);}catch(error){if(__DEV__)console.warn('MQTT cleanup failed during logout',error?.message||error);}
  setActiveMachine(null);await signOut();setRoute('Login');showToast.info('Signed out','Your session has been closed.');
 };
 if(restoring)return <SplashScreen message="Restoring secure session"/>;
 if(!locationReady)return <SplashScreen message="Preparing location access"/>;
 if(!session){
  const shared={busy:authBusy,error:authError,locationError,locationReady:Boolean(location),onClearError:()=>{setAuthError('');setLocationError('');}};
  return route==='Register'?<RegisterScreen {...shared} onBack={()=>{setRoute('Login');setAuthError('');}} onSubmit={values=>authenticate('register',values)}/>:<LoginScreen {...shared} onRegister={()=>{setRoute('Register');setAuthError('');}} onSubmit={values=>authenticate('login',values)}/>;
 }
 if(!activeMachine&&route==='AddGsm')return <AddGsmDeviceScreen onBack={()=>setRoute('GsmSelection')} onCreated={()=>{setRoute('GsmSelection');showToast.success('GSM device added','The device is now linked to your account.');}}/>;
 if(!activeMachine)return <GsmSelectionScreen session={session} onLogout={logout} onAddGsm={()=>setRoute('AddGsm')} onManageUsers={selection=>{setActiveMachine(selection);setMembersReturnRoute('GsmSelection');setRoute('Members');}} onSelect={selection=>{setActiveMachine(selection);setRoute('Dashboard');}}/>;
 const currentSession={...session,...activeMachine};
 if(route==='AddMember')return <AddSubUserScreen session={currentSession} onBack={()=>setRoute('Members')} onCreated={()=>{setRoute('Members');showToast.success('SUB user created','The new user can now access this GSM.');}}/>;
 if(route==='Members')return <MemberManagementScreen session={currentSession} onBack={()=>{if(membersReturnRoute==='GsmSelection')setActiveMachine(null);setRoute(membersReturnRoute);}} onAdd={()=>setRoute('AddMember')}/>;
 if(route==='Machine')return <MachineDetailsScreen session={currentSession} onBack={()=>setRoute('Dashboard')}/>;
 if(route==='MachineSettings')return <MachineSettingsScreen session={currentSession} onBack={()=>setRoute('Dashboard')}/>;
 if(route==='Settings')return <SettingsScreen onBack={()=>setRoute('Dashboard')} onLogout={logout}/>;
 if(route==='Profile')return <ProfileScreen session={currentSession} onBack={()=>setRoute('Dashboard')}/>;
 return <DashboardScreen session={currentSession} onBack={()=>{setActiveMachine(null);setRoute('GsmSelection');}} onMembers={()=>{setMembersReturnRoute('Dashboard');setRoute('Members');}} onMachineDetails={()=>setRoute('Machine')} onMachineSettings={()=>setRoute('MachineSettings')} onProfile={()=>setRoute('Profile')} onSettings={()=>setRoute('Settings')}/>;
};
export default AppNavigator;
