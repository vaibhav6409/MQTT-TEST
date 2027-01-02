import React,{useState} from 'react';
import {ScrollView,StyleSheet,View} from 'react-native';
import {AppAlert,AppButton,AppCard,AppError,AppHeader,AppIcon,AppScreen,AppText,AppTextInput} from '../../components/common';
import {colors,spacing} from '../../theme';
import {hp,wp} from '../../utils/responsive';
import {sanitizeMobileNumberInput,validateMobileNumber} from '../../utils/mobileNumber';
import * as MemberService from '../../services/MemberService';

const AddSubUserScreen=({session,onBack,onCreated})=>{
 const gsmNumber=session.machine.gsmNumber,actor={role:session.association.role};
 const [mobile,setMobile]=useState(''),[canRead,setCanRead]=useState(true),[canPublish,setCanPublish]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState(false);
 const submit=async()=>{
  const checked=validateMobileNumber(mobile);
  if(!checked.valid){setError(checked.message);return;}
  setBusy(true);setError('');
  try{await MemberService.addMember({gsmNumber,mobile:checked.value,canRead,canPublish,actor});setSuccess(true);}
  catch(e){setError(e.message||'Unable to create SUB user.');}
  finally{setBusy(false);}
 };
 return <AppScreen style={styles.screen}>
  <AppHeader title="Add SUB user" subtitle={gsmNumber} onBack={onBack}/>
  <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
   <View style={styles.intro}><View style={styles.icon}><AppIcon name="account-plus-outline" size={25} color={colors.primary}/></View><View style={styles.flex}><AppText size="title" weight="heavy">Create new access</AppText><AppText size="sm" color={colors.textSecondary}>Add a mobile number and choose its permissions for this GSM.</AppText></View></View>
   <AppCard style={styles.card}>
    <AppTextInput label="Mobile number" value={mobile} onChangeText={v=>{setMobile(sanitizeMobileNumberInput(v));setError('');}} keyboardType="number-pad" maxLength={10} placeholder="10-digit mobile number" editable={!busy}/>
    <View style={styles.passwordNote}><AppIcon name="lock-check-outline" size={19} color={colors.success}/><View style={styles.flex}><AppText size="sm" weight="semiBold">Default password will be assigned</AppText><AppText size="xs" color={colors.textSecondary}>The same default password used during MAIN user login and registration will be sent automatically.</AppText></View></View>
    <View style={styles.permission}><View style={styles.flex}><AppText size="sm" weight="semiBold">Can read</AppText><AppText size="xs" color={colors.textSecondary}>View machine telemetry and status</AppText></View><AppButton title={canRead?'Enabled':'Disabled'} variant={canRead?'primary':'outline'} onPress={()=>setCanRead(v=>!v)} style={styles.toggle}/></View>
    <View style={styles.permission}><View style={styles.flex}><AppText size="sm" weight="semiBold">Can publish</AppText><AppText size="xs" color={colors.textSecondary}>Send motor commands</AppText></View><AppButton title={canPublish?'Enabled':'Disabled'} variant={canPublish?'primary':'outline'} onPress={()=>setCanPublish(v=>!v)} style={styles.toggle}/></View>
    {error?<AppError message={error}/>:null}
    <AppButton title="Create SUB user" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="account-plus-outline" size={18} color={colors.white}/>} style={styles.submit}/>
    <AppButton title="Cancel" variant="outline" disabled={busy} onPress={onBack}/>
   </AppCard>
  </ScrollView>
  <AppAlert visible={success} type="success" title="SUB user created" message="The new user has been added to this GSM device." confirmText="Continue" onConfirm={()=>{setSuccess(false);onCreated?.();}} onDismiss={()=>{setSuccess(false);onCreated?.();}}/>
 </AppScreen>;
};
const styles=StyleSheet.create({screen:{flex:1},content:{padding:wp(spacing.lg),paddingBottom:hp(32)},flex:{flex:1},intro:{flexDirection:'row',alignItems:'center',gap:wp(12),marginBottom:hp(18)},icon:{width:wp(50),height:wp(50),borderRadius:wp(14),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},card:{gap:hp(14)},passwordNote:{flexDirection:'row',alignItems:'center',gap:wp(10),padding:wp(12),borderRadius:wp(10),backgroundColor:colors.surfaceMuted,borderWidth:1,borderColor:colors.border},permission:{flexDirection:'row',alignItems:'center',gap:wp(10),borderTopWidth:1,borderTopColor:colors.border,paddingTop:hp(13)},toggle:{minWidth:wp(94)},submit:{marginTop:hp(8)}});
export default AddSubUserScreen;
