import React, { useCallback, useEffect, useState } from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {AppAlert, AppButton, AppCard, AppEmptyState, AppError, AppIcon, AppLoader, AppScreen, AppText} from '../components/common';
import {colors, spacing} from '../theme';
import {hp, wp} from '../utils/responsive';
import * as GsmService from '../services/GsmManagementService';
const valueOf = (item, keys) => {
  for (const key of keys) if (item?.[key] !== undefined && item?.[key] !== null) return item[key];
  return '';
};
const GsmSelectionScreen = ({session, onSelect, onLogout, onAddGsm, onManageUsers}) => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState(null);
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try {const data = await GsmService.listGsmDevices(); setDevices(Array.isArray(data) ? data : []);}
    catch (e) {setError(e.message || 'Unable to load GSM devices.');}
    finally {setLoading(false);}
  }, []);
  useEffect(() => {refresh();}, [refresh]);
  const role = String(session.role || '').toLowerCase();
  const isMain = (role.includes('user') && !role.includes('sub')) || role === 'main';
  const buildSelection = item => {
    const gsm = valueOf(item, ['gsmNumber','gsmImeiNumber','imeiNumber','gsm','deviceNumber']);
    const id = valueOf(item, ['id','gsmId','gsmMasterId']) || gsm;
    const readValue = item?.canRead ?? item?.CanRead;
    const publishValue = item?.canPublish ?? item?.CanPublish;
    return {
      machine: {id, gsmNumber: gsm || String(id), name: valueOf(item, ['name','machineName','deviceName']) || 'GSM Motor Controller'},
      association: {role: isMain ? 'MAIN' : 'SUB', clientIdentity: item.clientIdentity || item.identity || '', permissions: {canRead: readValue === undefined ? true : Boolean(readValue), canCommand: publishValue === undefined ? false : Boolean(publishValue), canManageMembers: isMain}},
      user: {mobile: session.mobileNumber || session.loginIdentifier || ''},
    };
  };
  const select = item => onSelect(buildSelection(item));
  const manage = item => onManageUsers?.(buildSelection(item));
  return (
    <AppScreen style={styles.screen}>
      <View style={styles.hero}>
        <View style={styles.flex}>
          <AppText size="title" weight="heavy">Your GSM devices</AppText>
          <AppText size="sm" color={colors.textSecondary}>Choose a device to monitor and control.</AppText>
        </View>
        <AppButton title="Sign out" variant="outline" onPress={() => setAlert({type:'warning',title:'Sign out?',message:'You will be signed out of your MQTT account.',confirmText:'Sign out',cancelText:'Cancel',onConfirm:()=>{setAlert(null);onLogout();}})} style={styles.signout}/>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.stats}>
          <View style={styles.flex}><AppText size="xs" color={colors.textSecondary}>ASSIGNED DEVICES</AppText><AppText size="xl" weight="heavy" color={colors.primary}>{devices.length}</AppText></View>
          <AppIcon name="server-network" size={25} color={colors.primary}/>
        </View>
        {isMain ? <AppButton title="Add GSM device" variant="outline" onPress={onAddGsm} icon={<AppIcon name="plus" size={18} color={colors.primary}/>} style={styles.add}/> : null}
        {error ? <AppError message={error}/> : null}
        {loading ? <AppLoader message="Loading GSM devices"/> : devices.length === 0 ? <AppEmptyState icon={<AppIcon name="access-point" size={30}/>} title="No GSM devices found" description="Add a GSM device or contact your MAIN user to get access."/> : devices.map((item,index)=>{
          const gsm = valueOf(item,['gsmNumber','gsmImeiNumber','imeiNumber','gsm','deviceNumber']);
          const name = valueOf(item,['name','machineName','deviceName']) || 'Motor controller';
          const active = item?.isActivated ?? item?.IsActivated ?? item?.isActive ?? true;
          return <AppCard key={String(valueOf(item,['id','gsmId','gsmMasterId']) || gsm || index)} style={styles.deviceCard} contentStyle={styles.deviceContent}>
            <View style={styles.deviceTop}>
              <View style={styles.deviceInfo}>
                <AppText size="md" weight="bold">{gsm || 'GSM device'}</AppText>
                <AppText size="xs" color={colors.textSecondary}>{name}</AppText>
                <View style={styles.status}><View style={[styles.dot,{backgroundColor:active?colors.success:colors.textMuted}]}/><AppText size="xs" color={active?colors.success:colors.textMuted}>{active?'Active':'Inactive'}</AppText></View>
              </View>
              <AppButton title="Open" onPress={()=>select(item)} style={styles.open}/>
            </View>
            {isMain ? <View style={styles.cardFooter}>
              <View style={styles.flex}><AppText size="sm" weight="semiBold">SUB user access</AppText><AppText size="xs" color={colors.textSecondary}>Manage users and device permissions</AppText></View>
              <AppButton title="Manage users" variant="outline" onPress={()=>manage(item)} style={styles.manage}/>
            </View> : null}
          </AppCard>;
        })}
      </ScrollView>
      <AppAlert visible={Boolean(alert)} type={alert?.type} title={alert?.title} message={alert?.message} confirmText={alert?.confirmText} cancelText={alert?.cancelText} onConfirm={alert?.onConfirm} onCancel={()=>setAlert(null)} onDismiss={()=>setAlert(null)}/>
    </AppScreen>
  );
};
const styles = StyleSheet.create({
  screen:{flex:1}, flex:{flex:1}, content:{padding:wp(spacing.lg),paddingBottom:hp(30)},
  hero:{flexDirection:'row',alignItems:'center',gap:wp(10),marginTop:hp(16),marginBottom:hp(16),paddingHorizontal:wp(spacing.lg)},
  signout:{minHeight:hp(40),borderRadius:wp(13),paddingHorizontal:wp(12)},
  stats:{flexDirection:'row',alignItems:'center',padding:wp(15),borderRadius:wp(17),backgroundColor:colors.primarySoft,marginBottom:hp(13)},
  deviceCard:{marginBottom:hp(13),borderRadius:wp(20),borderColor:'#EEF0F2',backgroundColor:colors.surface,shadowColor:'#172B3A',shadowOpacity:0.045,shadowRadius:wp(10),shadowOffset:{width:0,height:hp(3)},elevation:2},
  deviceContent:{paddingHorizontal:wp(16),paddingVertical:hp(16)},
  deviceTop:{flexDirection:'row',alignItems:'center',gap:wp(10)},deviceInfo:{flex:1,gap:hp(4)},
  status:{flexDirection:'row',alignItems:'center',gap:wp(5),marginTop:hp(3)},dot:{width:wp(7),height:wp(7),borderRadius:wp(4)},
  open:{minWidth:wp(76),minHeight:hp(42),borderRadius:wp(13)},
  cardFooter:{flexDirection:'row',alignItems:'center',gap:wp(8),borderTopWidth:1,borderTopColor:colors.border,marginTop:hp(15),paddingTop:hp(13)},
  manage:{minHeight:hp(40),paddingHorizontal:wp(10),borderRadius:wp(12)},add:{marginBottom:hp(14),borderRadius:wp(14),minHeight:hp(49)},
});
export default GsmSelectionScreen;
