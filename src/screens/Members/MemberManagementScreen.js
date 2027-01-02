import React,{useCallback,useEffect,useState} from 'react';
import {ScrollView,StyleSheet,View} from 'react-native';
import {AppButton,AppCard,AppEmptyState,AppError,AppHeader,AppIcon,AppLoader,AppModal,AppText,AppTextInput} from '../../components/common';
import {colors,spacing} from '../../theme';
import {hp,wp} from '../../utils/responsive';
import {USER_LIMITS} from '../../constants/appConstants';
import {sanitizeMobileNumberInput,validateMobileNumber} from '../../utils/mobileNumber';
import * as MemberService from '../../services/MemberService';

const getMobile=item=>String(item?.mobileNumber??item?.MobileNumber??item?.mobile??item?.user?.mobileNumber??'');
const getName=item=>String(item?.name??item?.userName??item?.user?.name??'SUB User');
const getRead=item=>Boolean(item?.canRead??item?.CanRead??true);
const getPublish=item=>Boolean(item?.canPublish??item?.CanPublish??false);
const getActive=item=>Boolean(item?.isActivated??item?.IsActivated??true);

const MemberManagementScreen=({session,onBack})=>{
 const gsmNumber=session.machine.gsmNumber;
 const actor={role:session.association.role};
 const [members,setMembers]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [showAdd,setShowAdd]=useState(false),[pendingDelete,setPendingDelete]=useState(null);
 const [mobile,setMobile]=useState(''),[password,setPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState('');
 const [canRead,setCanRead]=useState(true),[canPublish,setCanPublish]=useState(false),[formError,setFormError]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{setMembers(await MemberService.listMembers({gsmNumber,actor}));}catch(e){setError(e.message||'Unable to load SUB users.');}finally{setLoading(false);}},[gsmNumber,actor.role]);
 useEffect(()=>{refresh();},[refresh]);
 const resetForm=()=>{setMobile('');setPassword('');setConfirmPassword('');setCanRead(true);setCanPublish(false);setFormError('');};
 const add=async()=>{
  const checked=validateMobileNumber(mobile);if(!checked.valid){setFormError(checked.message);return;}
  if(password&&password!==confirmPassword){setFormError('Password and confirm password do not match.');return;}
  if(password&&password.length<6){setFormError('Password must contain at least 6 characters.');return;}
  setBusy(true);setFormError('');setError('');
  try{await MemberService.addMember({gsmNumber,mobile:checked.value,password:password||undefined,confirmPassword:confirmPassword||undefined,canRead,canPublish,actor});setShowAdd(false);resetForm();await refresh();}
  catch(e){setFormError(e.message||'Unable to add SUB user.');}
  finally{setBusy(false);}
 };
 const update=async(member,nextRead,nextPublish)=>{
  setBusy(true);setError('');
  try{await MemberService.updateMember({gsmNumber,mobileNumber:getMobile(member),canRead:nextRead,canPublish:nextPublish,actor});await refresh();}
  catch(e){setError(e.message||'Unable to update permissions.');}
  finally{setBusy(false);}
 };
 const remove=async()=>{
  if(!pendingDelete)return;setBusy(true);setError('');
  try{await MemberService.removeMember({gsmNumber,mobileNumber:getMobile(pendingDelete),actor});setPendingDelete(null);await refresh();}
  catch(e){setError(e.message||'Unable to delete SUB user.');}
  finally{setBusy(false);}
 };
 const count=members.length;
 return <View style={styles.flex}>
  <AppHeader title="SUB User Management" subtitle={`${gsmNumber} · ${count}/${USER_LIMITS.MAX_SUB_USERS} users`} onBack={onBack} right={<AppButton title="Refresh" variant="outline" onPress={refresh} disabled={loading} style={styles.refresh}/>}/>
  <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
   <AppCard style={styles.summary}><View style={styles.summaryTop}><View style={styles.summaryIcon}><AppIcon name="account-multiple-outline" size={22} color={colors.primary}/></View><View style={styles.flex}><AppText size="md" weight="bold">SUB user capacity</AppText><AppText size="xs" color={colors.textSecondary}>Maximum 4 SUB users for each GSM device.</AppText></View><AppText size="lg" weight="heavy" color={colors.primary}>{count}/4</AppText></View><View style={styles.progress}><View style={[styles.progressFill,{width:`${Math.min(100,count/4*100)}%`}]}/></View></AppCard>
   {error?<AppError message={error}/>:null}
   <AppButton title="Add SUB user" onPress={()=>{resetForm();setShowAdd(true);}} disabled={count>=4||busy} icon={<AppIcon name="account-plus-outline" color={colors.white} size={18}/>} style={styles.addButton}/>
   {loading?<AppLoader message="Loading SUB users"/>:members.length===0?<AppEmptyState icon={<AppIcon name="account-multiple-outline" size={30}/>} title="No SUB users yet" description="Add a mobile number to share access to this GSM device."/>:members.map((member,index)=>{
    const mobileValue=getMobile(member),read=getRead(member),publish=getPublish(member),active=getActive(member);
    return <AppCard key={String(member.id??member.userId??mobileValue??index)} style={styles.memberCard}>
     <View style={styles.memberHeader}><View style={styles.avatar}><AppIcon name="account-outline" color={colors.primary} size={22}/></View><View style={styles.flex}><AppText size="md" weight="bold">{getName(member)}</AppText><AppText size="xs" color={colors.textSecondary}>{mobileValue||'Mobile unavailable'}</AppText></View><View style={styles.active}><View style={[styles.activeDot,{backgroundColor:active?colors.success:colors.textMuted}]}/><AppText size="xs" weight="bold" color={active?colors.success:colors.textMuted}>{active?"ACTIVE":"INACTIVE"}</AppText></View></View>
     <View style={styles.permissionLine}><View style={styles.flex}><AppText size="sm" weight="semiBold">Read permission</AppText><AppText size="xs" color={colors.textSecondary}>View machine telemetry and status</AppText></View><AppButton title={read?'Allowed':'Blocked'} variant={read?'primary':'outline'} disabled={busy} onPress={()=>update(member,!read,publish)} style={styles.permissionButton}/></View>
     <View style={styles.permissionLine}><View style={styles.flex}><AppText size="sm" weight="semiBold">Publish permission</AppText><AppText size="xs" color={colors.textSecondary}>Send motor commands</AppText></View><AppButton title={publish?'Allowed':'Blocked'} variant={publish?'primary':'outline'} disabled={busy} onPress={()=>update(member,read,!publish)} style={styles.permissionButton}/></View>
     <AppButton title="Delete SUB user" variant="outline" onPress={()=>setPendingDelete(member)} disabled={busy} style={styles.deleteButton}/>
    </AppCard>;
   })}
  </ScrollView>
  <AppModal visible={showAdd} onClose={()=>{if(!busy)setShowAdd(false);}}>
   <AppText size="lg" weight="heavy">Add SUB user</AppText>
   <AppText size="sm" color={colors.textSecondary} style={styles.modalDescription}>Add an existing or new mobile number to this GSM. Leave password blank when restoring an existing deleted SUB user, if supported by the backend.</AppText>
   <AppTextInput label="Mobile number" value={mobile} onChangeText={v=>{setMobile(sanitizeMobileNumberInput(v));setFormError('');}} keyboardType="number-pad" maxLength={10} placeholder="10-digit mobile number"/>
   <AppTextInput label="Password (new user)" value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter password" style={styles.inputGap}/>
   <AppTextInput label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="Confirm password" style={styles.inputGap}/>
   <View style={styles.toggleRow}><View style={styles.flex}><AppText size="sm" weight="semiBold">Can read</AppText><AppText size="xs" color={colors.textSecondary}>View machine data</AppText></View><AppButton title={canRead?'Enabled':'Disabled'} variant={canRead?'primary':'outline'} onPress={()=>setCanRead(v=>!v)} style={styles.permissionButton}/></View>
   <View style={styles.toggleRow}><View style={styles.flex}><AppText size="sm" weight="semiBold">Can publish</AppText><AppText size="xs" color={colors.textSecondary}>Send motor commands</AppText></View><AppButton title={canPublish?'Enabled':'Disabled'} variant={canPublish?'primary':'outline'} onPress={()=>setCanPublish(v=>!v)} style={styles.permissionButton}/></View>
   {formError?<AppError message={formError}/>:null}
   <AppButton title="Create SUB user" loading={busy} onPress={add} style={styles.modalButton}/>
   <AppButton title="Cancel" variant="outline" disabled={busy} onPress={()=>setShowAdd(false)} style={styles.modalButton}/>
  </AppModal>
  <AppModal visible={Boolean(pendingDelete)} onClose={()=>{if(!busy)setPendingDelete(null);}}>
   <AppText size="lg" weight="heavy">Delete SUB user?</AppText>
   <AppText size="sm" color={colors.textSecondary} style={styles.modalDescription}>This will remove {getMobile(pendingDelete||{})} from {gsmNumber} and disable their permissions for this GSM.</AppText>
   {error?<AppError message={error}/>:null}
   <AppButton title="Confirm delete" loading={busy} onPress={remove} style={styles.modalButton}/>
   <AppButton title="Cancel" variant="outline" disabled={busy} onPress={()=>setPendingDelete(null)} style={styles.modalButton}/>
  </AppModal>
 </View>;
};
const styles=StyleSheet.create({flex:{flex:1},content:{paddingHorizontal:wp(spacing.lg),paddingBottom:hp(28)},refresh:{minHeight:hp(38)},summary:{marginBottom:hp(14)},summaryTop:{flexDirection:'row',alignItems:'center',gap:wp(10)},summaryIcon:{width:wp(42),height:wp(42),borderRadius:wp(10),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},progress:{height:hp(6),backgroundColor:colors.surfaceMuted,borderRadius:wp(4),overflow:'hidden',marginTop:hp(14)},progressFill:{height:'100%',backgroundColor:colors.primary,borderRadius:wp(4)},addButton:{marginBottom:hp(14)},memberCard:{marginBottom:hp(12)},memberHeader:{flexDirection:'row',alignItems:'center',gap:wp(10),marginBottom:hp(12)},avatar:{width:wp(42),height:wp(42),borderRadius:wp(21),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},active:{flexDirection:'row',alignItems:'center',gap:wp(5)},activeDot:{width:wp(7),height:wp(7),borderRadius:wp(4),backgroundColor:colors.success},permissionLine:{flexDirection:'row',alignItems:'center',gap:wp(8),borderTopWidth:1,borderTopColor:colors.border,paddingTop:hp(10),marginTop:hp(10)},permissionButton:{minWidth:wp(88),minHeight:hp(40)},deleteButton:{marginTop:hp(14),borderColor:colors.error},modalDescription:{marginVertical:hp(10),lineHeight:hp(20)},inputGap:{marginTop:hp(10)},toggleRow:{flexDirection:'row',alignItems:'center',borderTopWidth:1,borderTopColor:colors.border,paddingTop:hp(10),marginTop:hp(10)},modalButton:{marginTop:hp(10)}});
export default MemberManagementScreen;
