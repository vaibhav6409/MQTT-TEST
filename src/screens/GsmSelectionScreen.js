import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppEmptyState,
  AppError,
  AppHeader,
  AppIcon,
  AppLoader,
  AppScreen,
  AppText,
} from '../components/common';
import { colors, spacing } from '../theme';
import { hp, wp } from '../utils/responsive';
import * as GsmService from '../services/GsmManagementService';
const valueOf = (item, keys) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) return item[key];
  }
  return '';
};
const GsmSelectionScreen = ({
  session,
  onSelect,
  onLogout,
  onAddGsm,
  onManageUsers,
}) => {
  const [devices, setDevices] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [alert, setAlert] = useState(null);
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await GsmService.listGsmDevices();
      setDevices(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Unable to load GSM devices.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  const role = String(session.role || '').toLowerCase(),
    isMain =
      (role.includes('user') && !role.includes('sub')) || role === 'main';
  const buildSelection = item => {
    const gsm = valueOf(item, [
        'gsmNumber',
        'gsmImeiNumber',
        'imeiNumber',
        'gsm',
        'deviceNumber',
      ]),
      id = valueOf(item, ['id', 'gsmId', 'gsmMasterId']) || gsm;
    const readValue = item?.canRead ?? item?.CanRead,
      publishValue = item?.canPublish ?? item?.CanPublish;
    return {
      machine: {
        id,
        gsmNumber: gsm || String(id),
        name:
          valueOf(item, ['name', 'machineName', 'deviceName']) ||
          'GSM Motor Controller',
      },
      association: {
        role: isMain ? 'MAIN' : 'SUB',
        clientIdentity: item.clientIdentity || item.identity || '',
        permissions: {
          canRead: readValue === undefined ? true : Boolean(readValue),
          canCommand:
            publishValue === undefined ? false : Boolean(publishValue),
          canManageMembers: isMain,
        },
      },
      user: { mobile: session.mobileNumber || session.loginIdentifier || '' },
    };
  };
  const select = item => onSelect(buildSelection(item));
  const manage = item => onManageUsers?.(buildSelection(item));
  return (
    <AppScreen style={styles.screen}>
        <View style={styles.hero}>
          <View style={styles.heroMark}><AppIcon name="access-point-network" size={23} color={colors.white}/></View>
          <View style={styles.flex}>
            <AppText size="title" weight="heavy">
              Your GSM devices
            </AppText>
            <AppText size="sm" color={colors.textSecondary}>
              Choose a device to monitor and control.
            </AppText>
          </View>
          {/* <AppButton
            title="Refresh"
            variant="outline"
            onPress={refresh}
            disabled={loading}
            style={styles.refresh}
          /> */}
           <AppButton
            title="Sign out"
            variant="outline"
            onPress={() =>
              setAlert({
                type: 'warning',
                title: 'Sign out?',
                message: 'You will be signed out of your MQTT account.',
                confirmText: 'Sign out',
                cancelText: 'Cancel',
                onConfirm: () => {
                  setAlert(null);
                  onLogout();
                },
              })
            }
            style={styles.signout}
          />
        </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
      
        <View style={styles.stats}>
          <View style={styles.flex}>
            <AppText size="xs" color={colors.textSecondary}>
              ASSIGNED DEVICES
            </AppText>
            <AppText size="xl" weight="heavy" color={colors.primary}>
              {devices.length}
            </AppText>
          </View>
          <AppIcon name="server-network" size={25} color={colors.primary} />
        </View>
        {error ? <AppError message={error} /> : null}
        {loading ? (
          <AppLoader message="Loading GSM devices" />
        ) : devices.length === 0 ? (
          <AppEmptyState
            icon={<AppIcon name="access-point" size={30} />}
            title="No GSM devices found"
            description="Add a GSM device or contact your MAIN user to get access."
          />
        ) : (
          devices.map((item, index) => {
            const gsm = valueOf(item, [
                'gsmNumber',
                'gsmImeiNumber',
                'imeiNumber',
                'gsm',
                'deviceNumber',
              ]),
              name =
                valueOf(item, ['name', 'machineName', 'deviceName']) ||
                'Motor controller',
              active =
                item?.isActivated ??
                item?.IsActivated ??
                item?.isActive ??
                true;
            return (
              <AppCard
                key={String(
                  valueOf(item, ['id', 'gsmId', 'gsmMasterId']) || gsm || index,
                )}
                style={styles.deviceCard}
              >
                <View style={styles.deviceTop}>
                  <View style={styles.deviceIcon}>
                    <AppIcon
                      name="access-point-network"
                      size={23}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.deviceInfo}>
                    <AppText size="md" weight="bold">
                      {gsm || 'GSM device'}
                    </AppText>
                    <AppText size="xs" color={colors.textSecondary}>
                      {name}
                    </AppText>
                    <View style={styles.status}>
                      <View
                        style={[
                          styles.dot,
                          {
                            backgroundColor: active
                              ? colors.success
                              : colors.textMuted,
                          },
                        ]}
                      />
                      <AppText
                        size="xs"
                        color={active ? colors.success : colors.textMuted}
                      >
                        {active ? 'Active' : 'Inactive'}
                      </AppText>
                    </View>
                  </View>
                  <AppButton
                    title="Open"
                    onPress={() => select(item)}
                    style={styles.open}
                  />
                </View>
                {isMain ? (
                  <View style={styles.cardFooter}>
                    <AppIcon
                      name="account-group-outline"
                      size={17}
                      color={colors.primary}
                    />
                    <View style={styles.flex}>
                      <AppText size="sm" weight="semiBold">
                        SUB user access
                      </AppText>
                      <AppText size="xs" color={colors.textSecondary}>
                        Manage users and device permissions
                      </AppText>
                    </View>
                    <AppButton
                      title="User management"
                      variant="outline"
                      onPress={() => manage(item)}
                      style={styles.manage}
                    />
                  </View>
                ) : null}
              </AppCard>
            );
          })
        )}
        {isMain ? (
          <AppButton
            title="Add GSM device"
            variant="outline"
            onPress={onAddGsm}
            icon={<AppIcon name="plus" size={18} color={colors.primary} />}
            style={styles.add}
          />
        ) : null}
      </ScrollView>
      <AppAlert
        visible={Boolean(alert)}
        type={alert?.type}
        title={alert?.title}
        message={alert?.message}
        confirmText={alert?.confirmText}
        cancelText={alert?.cancelText}
        onConfirm={alert?.onConfirm}
        onCancel={() => setAlert(null)}
        onDismiss={() => setAlert(null)}
      />
    </AppScreen>
  );
};
const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: wp(spacing.lg), paddingBottom: hp(30) },
  signout: { minHeight: hp(38) },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(10),
    marginTop: hp(16),
    marginBottom: hp(16),
    paddingHorizontal: wp(spacing.lg),
  },
  heroIcon: {
    width: wp(48),
    height: wp(48),
    borderRadius: wp(13),
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refresh: { minHeight: hp(38) },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: wp(14),
    borderRadius: wp(12),
    backgroundColor: colors.primarySoft,
    marginBottom: hp(14),
  },
  deviceCard: { marginBottom: hp(12), borderRadius: wp(10), backgroundColor: colors.surface },
  deviceTop: { flexDirection: 'row', alignItems: 'center', gap: wp(10) },
  deviceIcon: {
    width: wp(44),
    height: wp(44),
    borderRadius: wp(11),
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfo: { flex: 1, gap: hp(3) },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(5),
    marginTop: hp(2),
  },
  dot: { width: wp(7), height: wp(7), borderRadius: wp(4) },
  open: { minWidth: wp(68) },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(8),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: hp(14),
    paddingTop: hp(12),
  },
  manage: { minHeight: hp(38), paddingHorizontal: wp(9) },
  add: { marginTop: hp(8) },
});
export default GsmSelectionScreen;
