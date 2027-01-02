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
  <View style={styles.page}>
   <AppHeader title="Add SUB user" subtitle={gsmNumber} onBack={onBack}/>
   <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
    <View style={styles.intro}>
     <AppText size="title" weight="heavy">Create new access</AppText>
     <AppText size="sm" color={colors.textSecondary}>Add a mobile number and choose what this user can do on this GSM device.</AppText>
    </View>
    <AppCard style={styles.card} contentStyle={styles.cardContent}>
     <View style={styles.sectionTitle}><AppText size="md" weight="bold">User details</AppText><AppText size="xs" color={colors.textSecondary}>Enter the user's registered mobile number.</AppText></View>
     <AppTextInput label="Mobile number" value={mobile} onChangeText={v=>{setMobile(sanitizeMobileNumberInput(v));setError('');}} keyboardType="number-pad" maxLength={10} placeholder="10-digit mobile number" editable={!busy}/>
     <View style={styles.passwordNote}>
      <View style={styles.noteIcon}><AppIcon name="lock-check-outline" size={18} color={colors.primary}/></View>
      <View style={styles.flex}><AppText size="sm" weight="semiBold">Default password assigned</AppText><AppText size="xs" color={colors.textSecondary}>The standard password is assigned automatically. No password entry is required.</AppText></View>
     </View>
    </AppCard>
    <AppCard style={styles.card} contentStyle={styles.cardContent}>
     <View style={styles.sectionTitle}><AppText size="md" weight="bold">Access permissions</AppText><AppText size="xs" color={colors.textSecondary}>Choose which actions this SUB user can perform.</AppText></View>
     <View style={styles.permission}>
      <View style={styles.permissionIcon}><AppIcon name="eye-outline" size={19} color={colors.primary}/></View>
      <View style={styles.flex}><AppText size="sm" weight="semiBold">Read machine data</AppText><AppText size="xs" color={colors.textSecondary}>View live telemetry and machine status.</AppText></View>
      <AppButton title={canRead?'ON':'OFF'} variant={canRead?'primary':'outline'} onPress={()=>setCanRead(v=>!v)} style={styles.toggle}/>
     </View>
     <View style={styles.permission}>
      <View style={styles.permissionIcon}><AppIcon name="tune-variant" size={19} color={colors.primary}/></View>
      <View style={styles.flex}><AppText size="sm" weight="semiBold">Send motor commands</AppText><AppText size="xs" color={colors.textSecondary}>Allow the user to publish motor commands.</AppText></View>
      <AppButton title={canPublish?'ON':'OFF'} variant={canPublish?'primary':'outline'} onPress={()=>setCanPublish(v=>!v)} style={styles.toggle}/>
     </View>
    </AppCard>
    {error?<AppError message={error}/>:null}
    <AppButton title="Create SUB user" loading={busy} disabled={busy} onPress={submit} icon={<AppIcon name="account-plus-outline" size={18} color={colors.white}/>} style={styles.submit}/>
    <AppButton title="Cancel" variant="outline" disabled={busy} onPress={onBack} style={styles.cancel}/>
   </ScrollView>
  </View>
  <AppAlert visible={success} type="success" title="SUB user created" message="The new user has been added to this GSM device." confirmText="Continue" onConfirm={()=>{setSuccess(false);onCreated?.();}} onDismiss={()=>{setSuccess(false);onCreated?.();}}/>
 </AppScreen>;
};
const styles=StyleSheet.create({
 screen:{flex:1},page:{flex:1,paddingHorizontal:wp(spacing.lg),paddingTop:hp(12)},
 content:{paddingTop:hp(4),paddingBottom:hp(34),gap:hp(13)},
 intro:{gap:hp(5),marginBottom:hp(2)},
 card:{borderRadius:wp(19),borderColor:'#EEF0F2',backgroundColor:colors.surface,shadowColor:'#172B3A',shadowOpacity:0.04,shadowRadius:wp(9),shadowOffset:{width:0,height:hp(3)},elevation:2},
 cardContent:{paddingHorizontal:wp(15),paddingVertical:hp(16),gap:hp(14)},
 sectionTitle:{gap:hp(3),marginBottom:hp(1)},
 flex:{flex:1},
 passwordNote:{flexDirection:'row',alignItems:'center',gap:wp(10),padding:wp(11),borderRadius:wp(13),backgroundColor:colors.surfaceMuted,borderWidth:1,borderColor:colors.border},
 noteIcon:{width:wp(34),height:wp(34),borderRadius:wp(11),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},
 permission:{flexDirection:'row',alignItems:'center',gap:wp(9),paddingTop:hp(12),borderTopWidth:1,borderTopColor:colors.border},
 permissionIcon:{width:wp(35),height:wp(35),borderRadius:wp(12),backgroundColor:'#EFF9FA',alignItems:'center',justifyContent:'center'},
 toggle:{minWidth:wp(58),minHeight:hp(37),paddingHorizontal:wp(10),borderRadius:wp(12)},
 submit:{minHeight:hp(51),borderRadius:wp(15),marginTop:hp(3)},cancel:{minHeight:hp(45),borderRadius:wp(14)},
});
export default AddSubUserScreen;
