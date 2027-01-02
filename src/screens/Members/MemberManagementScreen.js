import React,{useCallback,useEffect,useState} from 'react';
import {ScrollView,StyleSheet,View} from 'react-native';
import {AppAlert,AppButton,AppCard,AppEmptyState,AppError,AppHeader,AppIcon,AppLoader,AppScreen,AppText} from '../../components/common';
import {colors,spacing} from '../../theme';
import {hp,wp} from '../../utils/responsive';
import {USER_LIMITS} from '../../constants/appConstants';
import * as MemberService from '../../services/MemberService';
const getMobile=item=>String(item?.mobileNumber??item?.MobileNumber??item?.mobile??item?.user?.mobileNumber??'');
const getName=item=>String(item?.name??item?.userName??item?.user?.name??'SUB User');
const getRead=item=>Boolean(item?.canRead??item?.CanRead??true);
const getPublish=item=>Boolean(item?.canPublish??item?.CanPublish??false);
const getActive=item=>Boolean(item?.isActivated??item?.IsActivated??true);
const MemberManagementScreen=({session,onBack,onAdd})=>{
 const gsmNumber=session.machine.gsmNumber,actor={role:session.association.role};
 const [members,setMembers]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[pendingDelete,setPendingDelete]=useState(null),[pendingPermission,setPendingPermission]=useState(null);
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{setMembers(await MemberService.listMembers({gsmNumber,actor}));}catch(e){setError(e.message||'Unable to load SUB users.');}finally{setLoading(false);}},[gsmNumber,actor.role]);
 useEffect(()=>{refresh();},[refresh]);
 const update=async(member,nextRead,nextPublish)=>{setBusy(true);setError('');try{await MemberService.updateMember({gsmNumber,mobileNumber:getMobile(member),canRead:nextRead,canPublish:nextPublish,actor});await refresh();}catch(e){setError(e.message||'Unable to update permissions.');}finally{setBusy(false);}};
 const remove=async()=>{if(!pendingDelete)return;setBusy(true);setError('');try{await MemberService.removeMember({gsmNumber,mobileNumber:getMobile(pendingDelete),actor});setPendingDelete(null);await refresh();}catch(e){setError(e.message||'Unable to delete SUB user.');}finally{setBusy(false);}};
 const count=members.length;
 return <AppScreen style={styles.screen}>
  <View style={styles.page}>
   <AppHeader title="SUB User Management" subtitle={`${gsmNumber} · ${count}/${USER_LIMITS.MAX_SUB_USERS} users`} onBack={onBack} right={<AppButton title="Refresh" variant="outline" onPress={refresh} disabled={loading} style={styles.refresh}/>}/>
   <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
    <AppCard style={styles.summary}><View style={styles.summaryTop}><View style={styles.summaryIcon}><AppIcon name="account-multiple-outline" size={22} color={colors.primary}/></View><View style={styles.flex}><AppText size="md" weight="bold">SUB user capacity</AppText><AppText size="xs" color={colors.textSecondary}>Maximum 4 SUB users for each GSM device.</AppText></View><AppText size="lg" weight="heavy" color={colors.primary}>{count}/4</AppText></View><View style={styles.progress}><View style={[styles.progressFill,{width:`${Math.min(100,count/4*100)}%`}]}/></View></AppCard>
    {error?<AppError message={error}/>:null}
    <AppButton title="Add SUB user" onPress={onAdd} disabled={count>=USER_LIMITS.MAX_SUB_USERS||busy} icon={<AppIcon name="account-plus-outline" color={colors.white} size={18}/>} style={styles.addButton}/>
    {loading?<AppLoader message="Loading SUB users"/>:members.length===0?<AppEmptyState icon={<AppIcon name="account-multiple-outline" size={30}/>} title="No SUB users yet" description="Add a mobile number to share access to this GSM device."/>:members.map((member,index)=>{
     const mobileValue=getMobile(member),read=getRead(member),publish=getPublish(member),active=getActive(member);
     return <AppCard key={String(member.id??member.userId??mobileValue??index)} style={styles.memberCard}>
      <View style={styles.memberHeader}><View style={styles.avatar}><AppIcon name="account-outline" color={colors.primary} size={22}/></View><View style={styles.flex}><AppText size="md" weight="bold">{getName(member)}</AppText><AppText size="xs" color={colors.textSecondary}>{mobileValue||'Mobile unavailable'}</AppText></View><View style={styles.active}><View style={[styles.activeDot,{backgroundColor:active?colors.success:colors.textMuted}]}/><AppText size="xs" weight="bold" color={active?colors.success:colors.textMuted}>{active?'ACTIVE':'INACTIVE'}</AppText></View></View>
      <View style={styles.permissionLine}><View style={styles.flex}><AppText size="sm" weight="semiBold">Read permission</AppText><AppText size="xs" color={colors.textSecondary}>View machine telemetry and status</AppText></View><AppButton title={read?'Allowed':'Blocked'} variant={read?'primary':'outline'} disabled={busy} onPress={()=>setPendingPermission({member,read:!read,publish,title:'Change read permission?',message:`Read access will be ${!read?'allowed':'blocked'} for ${mobileValue}.`})} style={styles.permissionButton}/></View>
      <View style={styles.permissionLine}><View style={styles.flex}><AppText size="sm" weight="semiBold">Publish permission</AppText><AppText size="xs" color={colors.textSecondary}>Send motor commands</AppText></View><AppButton title={publish?'Allowed':'Blocked'} variant={publish?'primary':'outline'} disabled={busy} onPress={()=>setPendingPermission({member,read,publish:!publish,title:'Change publish permission?',message:`Command access will be ${!publish?'allowed':'blocked'} for ${mobileValue}.`})} style={styles.permissionButton}/></View>
      <AppButton title="Delete SUB user" variant="outline" onPress={()=>setPendingDelete(member)} disabled={busy} style={styles.deleteButton}/>
     </AppCard>;
    })}
   </ScrollView>
  </View>
  <AppAlert visible={Boolean(pendingDelete)} type="warning" title="Delete SUB user?" message={`This will remove ${getMobile(pendingDelete||{})} from ${gsmNumber} and disable their permissions for this GSM.`} confirmText="Delete user" cancelText="Cancel" onConfirm={remove} onCancel={()=>setPendingDelete(null)} onDismiss={()=>{if(!busy)setPendingDelete(null);}}/>
  <AppAlert visible={Boolean(pendingPermission)} type="warning" title={pendingPermission?.title} message={pendingPermission?.message} confirmText="Confirm change" cancelText="Cancel" onConfirm={()=>{const action=pendingPermission;setPendingPermission(null);if(action)update(action.member,action.read,action.publish);}} onCancel={()=>setPendingPermission(null)} onDismiss={()=>setPendingPermission(null)}/>
 </AppScreen>;
};
const styles=StyleSheet.create({
 screen:{flex:1},page:{flex:1,paddingHorizontal:wp(spacing.lg),paddingTop:hp(12)},flex:{flex:1},
 content:{paddingTop:hp(4),paddingBottom:hp(28)},
 refresh:{minHeight:hp(38),borderRadius:wp(12),paddingHorizontal:wp(11)},
 summary:{marginBottom:hp(14),borderRadius:wp(19),borderColor:'#EEF0F2'},summaryTop:{flexDirection:'row',alignItems:'center',gap:wp(10)},
 summaryIcon:{width:wp(42),height:wp(42),borderRadius:wp(13),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},
 progress:{height:hp(6),backgroundColor:colors.surfaceMuted,borderRadius:wp(4),overflow:'hidden',marginTop:hp(14)},progressFill:{height:'100%',backgroundColor:colors.primary,borderRadius:wp(4)},
 addButton:{marginBottom:hp(14),minHeight:hp(49),borderRadius:wp(14)},
 memberCard:{marginBottom:hp(12),borderRadius:wp(19),borderColor:'#EEF0F2'},memberHeader:{flexDirection:'row',alignItems:'center',gap:wp(10),marginBottom:hp(12)},
 avatar:{width:wp(42),height:wp(42),borderRadius:wp(21),backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},
 active:{flexDirection:'row',alignItems:'center',gap:wp(5)},activeDot:{width:wp(7),height:wp(7),borderRadius:wp(4),backgroundColor:colors.success},
 permissionLine:{flexDirection:'row',alignItems:'center',gap:wp(8),borderTopWidth:1,borderTopColor:colors.border,paddingTop:hp(10),marginTop:hp(10)},
 permissionButton:{minWidth:wp(88),minHeight:hp(40),borderRadius:wp(12)},deleteButton:{marginTop:hp(14),borderColor:colors.error,borderRadius:wp(13)},
});
export default MemberManagementScreen;
