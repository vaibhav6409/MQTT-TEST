import React,{useState} from 'react';
import {ScrollView,StyleSheet,View} from 'react-native';
import {AppButton,AppCard,AppError,AppHeader,AppIcon,AppScreen,AppText,AppTextInput} from '../components/common';
import {colors,spacing} from '../theme';
import {hp,wp} from '../utils/responsive';
import * as GsmService from '../services/GsmManagementService';

const AddGsmDeviceScreen=({onBack,onCreated})=>{
 const [gsmNumber,setGsmNumber]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const submit=async()=>{
  const value=gsmNumber.trim();
  if(!value){setError('Enter GSM number.');return;}
  if(!/^[A-Za-z0-9-]{3,32}$/.test(value)){setError('Enter a valid GSM number or ID.');return;}
  setBusy(true);setError('');
  try{await GsmService.addGsmDevice(value);onCreated?.();}
  catch(e){setError(e.message||'Unable to add GSM device.');}
  finally{setBusy(false);}
 };
 return <AppScreen style={styles.screen}>
  <View style={styles.page}>
   <AppHeader title="Add GSM device" subtitle="Link a motor controller" onBack={onBack}/>
   <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <View style={styles.intro}>
     <AppText size="title" weight="heavy">Connect a GSM device</AppText>
     <AppText size="sm" color={colors.textSecondary}>Add your motor controller using the GSM number provided with the device.</AppText>
    </View>
    <AppCard style={styles.card} contentStyle={styles.cardContent}>
     <View style={styles.sectionTitle}>
      <AppText size="md" weight="bold">Device details</AppText>
      <AppText size="xs" color={colors.textSecondary}>Enter the unique GSM number or ID.</AppText>
     </View>
     <AppTextInput label="GSM number" value={gsmNumber} onChangeText={v=>{setGsmNumber(v);setError('');}} placeholder="Enter GSM number or ID" autoCapitalize="characters" editable={!busy} returnKeyType="done" onSubmitEditing={submit}/>
     <View style={styles.infoNote}>
      <View style={styles.noteIcon}><AppIcon name="information-outline" size={18} color={colors.primary}/></View>
      <View style={styles.flex}><AppText size="sm" weight="semiBold">Before you continue</AppText><AppText size="xs" color={colors.textSecondary}>Make sure the GSM number matches the number assigned to your motor controller.</AppText></View>
     </View>
     {error?<AppError message={error}/>:null}
     <AppButton title="Add GSM device" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="plus" color={colors.white} size={18}/>} style={styles.submit}/>
     <AppButton title="Cancel" variant="outline" disabled={busy} onPress={onBack} style={styles.cancel}/>
    </AppCard>
   </ScrollView>
  </View>
 </AppScreen>;
};
const styles=StyleSheet.create({
 screen:{flex:1},page:{flex:1,paddingHorizontal:wp(spacing.lg),paddingTop:hp(12)},
 content:{paddingTop:hp(4),paddingBottom:hp(34),gap:hp(13)},
 intro:{gap:hp(5),marginBottom:hp(2)},
 card:{borderRadius:wp(19),borderColor:'#EEF0F2',backgroundColor:colors.surface,shadowColor:'#172B3A',shadowOpacity:0.04,shadowRadius:wp(9),shadowOffset:{width:0,height:hp(3)},elevation:2},
 cardContent:{paddingHorizontal:wp(15),paddingVertical:hp(16),gap:hp(15)},
 sectionTitle:{gap:hp(3),marginBottom:hp(1)},flex:{flex:1},
 infoNote:{flexDirection:'row',alignItems:'center',gap:wp(10),padding:wp(11),borderRadius:wp(13),backgroundColor:colors.surfaceMuted,borderWidth:1,borderColor:colors.border},
 noteIcon:{width:wp(34),height:wp(34),borderRadius:wp(11),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},
 submit:{minHeight:hp(51),borderRadius:wp(15),marginTop:hp(2)},cancel:{minHeight:hp(45),borderRadius:wp(14)},
});
export default AddGsmDeviceScreen;
