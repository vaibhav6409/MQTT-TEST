import React,{useCallback,useEffect,useState} from 'react';
import {ScrollView,StyleSheet,View} from 'react-native';
import {AppButton,AppCard,AppEmptyState,AppError,AppHeader,AppIcon,AppLoader,AppModal,AppText,AppTextInput,AppScreen} from '../components/common';
import {colors,spacing} from '../theme';
import {hp,wp} from '../utils/responsive';
import * as GsmService from '../services/GsmManagementService';

const valueOf=(item,keys)=>{for(const key of keys){if(item?.[key]!==undefined&&item?.[key]!==null)return item[key];}return '';};
const GsmSelectionScreen=({session,onSelect,onLogout})=>{
 const [devices,setDevices]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[showAdd,setShowAdd]=useState(false),[gsmNumber,setGsmNumber]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{const data=await GsmService.listGsmDevices();setDevices(Array.isArray(data)?data:[]);}catch(e){setError(e.message||'Unable to load GSM devices.');}finally{setLoading(false);}},[]);
 useEffect(()=>{refresh();},[refresh]);
 const add=async()=>{setBusy(true);setError('');try{await GsmService.addGsmDevice(gsmNumber);setShowAdd(false);setGsmNumber('');await refresh();}catch(e){setError(e.message||'Unable to add GSM.');}finally{setBusy(false);}};
 const role=String(session.role||'').toLowerCase();
 const isMain=role.includes('user')&&!role.includes('sub')||role==='main';
 const choose=item=>{
   const gsm=valueOf(item,['gsmNumber','gsmImeiNumber','imeiNumber','gsm','deviceNumber']);
   const id=valueOf(item,['id','gsmId','gsmMasterId'])||gsm;
   const readValue=item?.canRead??item?.CanRead;\n   const canRead=readValue===undefined?true:Boolean(readValue);
   const publishValue=item?.canPublish??item?.CanPublish;\n   const canPublish=publishValue===undefined?false:Boolean(publishValue);
   onSelect({machine:{id,gsmNumber:gsm||String(id),name:valueOf(item,['name','machineName','deviceName'])||'GSM Motor Controller'},association:{role:isMain?'MAIN':'SUB',clientIdentity:item.clientIdentity||item.identity||'',permissions:{canRead,canCommand:canPublish,canManageMembers:isMain}},user:{mobile:session.mobileNumber||session.loginIdentifier||''}});
 };
 return <AppScreen style={styles.screen}><View style={styles.flex}>
  <AppHeader title="GSM devices" subtitle={`Signed in as ${session.role||'User'}`} right={<AppButton title="Sign out" variant="outline" onPress={onLogout} style={styles.signout}/>}/>
  <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
   <View style={styles.heading}><View style={styles.flex}><AppText size="title" weight="heavy">Your machines</AppText><AppText size="sm" color={colors.textSecondary}>Select a GSM device to continue.</AppText></View><AppButton title="Refresh" variant="outline" onPress={refresh} disabled={loading}/></View>
   {error?<AppError message={error}/>:null}
   {loading?<AppLoader message="Loading GSM devices"/>:devices.length===0?<AppEmptyState icon={<AppIcon name="access-point" size={30}/>} title="No GSM devices found" description="No GSM device is currently assigned to this account."/>:devices.map((item,index)=>{const gsm=valueOf(item,['gsmNumber','gsmImeiNumber','imeiNumber','gsm','deviceNumber']);return <AppCard key={String(valueOf(item,['id','gsmId','gsmMasterId'])||gsm||index)} style={styles.deviceCard} contentStyle={styles.deviceContent}>
    <View style={styles.deviceIcon}><AppIcon name="access-point-network" size={23} color={colors.primary}/></View>
    <View style={styles.deviceInfo}><AppText size="md" weight="bold">{gsm||'GSM device'}</AppText><AppText size="xs" color={colors.textSecondary}>{valueOf(item,['name','machineName','deviceName'])||'Motor controller'}</AppText><AppText size="xs" color={colors.textMuted}>{valueOf(item,['status','deviceStatus','isActive'])||'Assigned device'}</AppText></View>
    <AppButton title="Open" onPress={()=>choose(item)} style={styles.open}/>
   </AppCard>;})}
   {isMain?<AppButton title="Add GSM device" variant="outline" onPress={()=>setShowAdd(true)} style={styles.add}/>:null}
  </ScrollView>
  <AppModal visible={showAdd} onClose={()=>setShowAdd(false)}><AppText size="lg" weight="bold">Add GSM device</AppText><AppText size="sm" color={colors.textSecondary}>Enter the GSM number assigned to your account.</AppText><AppTextInput label="GSM number" value={gsmNumber} onChangeText={setGsmNumber} placeholder="Enter GSM number" autoCapitalize="characters"/>{error?<AppError message={error}/>:null}<AppButton title="Add device" loading={busy} onPress={add} style={styles.modalButton}/><AppButton title="Cancel" variant="outline" onPress={()=>setShowAdd(false)} disabled={busy} style={styles.modalButton}/></AppModal>
 </View></AppScreen>;
};
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},flex:{flex:1},content:{padding:wp(spacing.lg),paddingBottom:hp(30)},heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:hp(16),gap:wp(8)},deviceCard:{marginBottom:hp(10),borderRadius:wp(12)},deviceContent:{flexDirection:'row',alignItems:'center',gap:wp(10)},deviceIcon:{width:wp(44),height:wp(44),borderRadius:wp(10),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},deviceInfo:{flex:1,gap:hp(3)},open:{minWidth:wp(68)},add:{marginTop:hp(10)},signout:{minHeight:hp(38)},modalButton:{marginTop:hp(10)}});
export default GsmSelectionScreen;
