import React,{useState} from 'react';
import {StyleSheet,View} from 'react-native';
import {AppButton,AppCard,AppError,AppHeader,AppIcon,AppScreen,AppText,AppTextInput} from '../components/common';
import {colors,spacing} from '../theme';
import {hp,wp} from '../utils/responsive';
import * as GsmService from '../services/GsmManagementService';
const AddGsmDeviceScreen=({onBack,onCreated})=>{
 const [gsmNumber,setGsmNumber]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const submit=async()=>{const value=gsmNumber.trim();if(!value){setError('Enter GSM number.');return;}if(!/^[A-Za-z0-9-]{3,32}$/.test(value)){setError('Enter a valid GSM number or ID.');return;}setBusy(true);setError('');try{await GsmService.addGsmDevice(value);onCreated?.();}catch(e){setError(e.message||'Unable to add GSM device.');}finally{setBusy(false);}};
 return <AppScreen style={styles.screen}>
  <AppHeader title="Add GSM device" subtitle="Link a motor controller" onBack={onBack}/>
  <View style={styles.content}>
   <View style={styles.intro}><View style={styles.icon}><AppIcon name="access-point-network" size={26} color={colors.primary}/></View><AppText size="title" weight="heavy">Connect a GSM device</AppText><AppText size="sm" color={colors.textSecondary}>Enter the GSM number provided with your motor controller.</AppText></View>
   <AppCard style={styles.card}>
    <AppTextInput label="GSM number" value={gsmNumber} onChangeText={v=>{setGsmNumber(v);setError('');}} placeholder="e.g. gsm1004" autoCapitalize="characters" editable={!busy}/>
    {error?<AppError message={error}/>:null}
    <AppButton title="Add device" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="plus" color={colors.white} size={18}/>} style={styles.submit}/>
    <AppButton title="Cancel" variant="outline" disabled={busy} onPress={onBack}/>
   </AppCard>
  </View>
 </AppScreen>;
};
const styles=StyleSheet.create({screen:{flex:1},content:{padding:wp(spacing.lg)},intro:{alignItems:'flex-start',gap:hp(8),marginBottom:hp(20)},icon:{width:wp(54),height:wp(54),borderRadius:wp(14),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center',marginBottom:hp(5)},card:{gap:hp(14)},submit:{marginTop:hp(4)}});
export default AddGsmDeviceScreen;
