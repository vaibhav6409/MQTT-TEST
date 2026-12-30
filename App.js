import React, { useEffect, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  AppCard,
  AppError,
  AppIcon,
  AppLoader,
  AppText,
  AppTextInput,
} from './src/components/common';
import { colors, spacing } from './src/theme';
import { hp, wp } from './src/utils/responsive';
import { useAuth } from './src/hooks/useAuth';
import * as MQTTService from './src/repositories/MQTTRepository';
import MemberManagementScreen from './src/screens/Members/MemberManagementScreen';
import MachineDetailsScreen from './src/screens/Machine/MachineDetailsScreen';
import SettingsScreen from './src/screens/Settings/SettingsScreen';
import ProfileScreen from './src/screens/Profile/ProfileScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import MachineSettingsScreen from './src/screens/Machine/MachineSettingsScreen';
import {
  sanitizeMobileNumberInput,
  validateMobileNumber,
} from './src/utils/mobileNumber';

const AuthScreen = ({ mode, onMode, onSubmit, busy, error, clearError }) => {
  const [mobile, setMobile] = useState('');
  const [gsmNumber, setGsmNumber] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [gsmError, setGsmError] = useState('');
  const registerMode = mode === 'register';
  const submit = async () => {
    clearError();
    const validation = validateMobileNumber(mobile);
    if (!validation.valid) {
      setMobileError(validation.message);
      return;
    }
    if (gsmNumber.trim().length < 3) {
      setGsmError('Enter a valid GSM ID.');
      return;
    }
    setMobileError('');
    setGsmError('');
    try {
      await onSubmit({ mobile: validation.value, gsmNumber: gsmNumber.trim() });
    } catch (e) {
      /* parent renders a reusable error */
    }
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <AppIcon
              name="access-point-network"
              size={32}
              color={colors.white}
            />
          </View>
          <AppText size="display" weight="heavy">
            SNR Motor Control
          </AppText>
          <AppText size="md" color={colors.textSecondary}>
            Monitor and manage your machine
          </AppText>
        </View>
        <AppCard>
          <AppText size="xl" weight="heavy" style={styles.formTitle}>
            {registerMode ? 'Create account' : 'Sign in'}
          </AppText>
          <AppText
            size="sm"
            color={colors.textSecondary}
            style={styles.formHint}
          >
            Use your registered mobile number and GSM number.
          </AppText>
          <AppTextInput
            label="Mobile number"
            value={mobile}
            onChangeText={value => {
              setMobile(sanitizeMobileNumberInput(value));
              setMobileError('');
            }}
            placeholder="10-digit number"
            keyboardType="number-pad"
            textContentType="telephoneNumber"
            maxLength={10}
            error={mobileError}
            style={styles.formField}
          />
          <AppText
            size="xs"
            color={colors.textSecondary}
            style={styles.mobileHint}
          >
            India only · 10 digits · starts with 6–9
          </AppText>
          <AppTextInput
            label="GSM ID"
            value={gsmNumber}
            onChangeText={value => {
              setGsmNumber(value);
              setGsmError('');
            }}
            placeholder="e.g. GSM-1001"
            autoCapitalize="characters"
            error={gsmError}
            style={styles.formField}
          />
          {error ? <AppError message={error} /> : null}
          <AppButton
            title={registerMode ? 'Create account' : 'Sign in'}
            loading={busy}
            onPress={submit}
            style={styles.submitButton}
          />
          <AppButton
            variant="outline"
            title={
              registerMode ? 'I already have an account' : 'Register with a GSM'
            }
            onPress={() => {
              clearError();
              setMobileError('');
              setGsmError('');
              onMode(registerMode ? 'login' : 'register');
            }}
            style={styles.modeButton}
          />
        </AppCard>
        <AppText
          size="xs"
          color={colors.textMuted}
          align="center"
          style={styles.demoHint}
        >
          Demo accounts: 9000000001 / GSM-1001 (MAIN) · 9000000002 / GSM-1001
          (SUB)
        </AppText>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const App = () => {
  const { session, restoring, signIn, signUp, signOut } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [screen, setScreen] = useState('dashboard');
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen !== 'dashboard') {
        setScreen('dashboard');
        return true;
      }
      return false;
    });
    return () => back.remove();
  }, [screen]);
  const submit = async credentials => {
    setAuthBusy(true);
    setAuthError('');
    try {
      if (authMode === 'register') await signUp(credentials);
      else await signIn(credentials);
    } catch (error) {
      setAuthError(error.message || 'Unable to continue. Please try again.');
      throw error;
    } finally {
      setAuthBusy(false);
    }
  };
  const logout = async () => {
    try {
      await MQTTService.disconnect(session?.machine?.id);
    } catch (error) {
      if (__DEV__)
        console.warn(
          'MQTT cleanup failed during logout',
          error?.message || error,
        );
    }
    await signOut();
    setScreen('dashboard');
  };
  const body = restoring ? (
    <AppLoader message="Restoring session" style={styles.loader} />
  ) : !session ? (
    <AuthScreen
      mode={authMode}
      onMode={setAuthMode}
      onSubmit={submit}
      busy={authBusy}
      error={authError}
      clearError={() => setAuthError('')}
    />
  ) : screen === 'members' ? (
    <MemberManagementScreen
      session={session}
      onBack={() => setScreen('dashboard')}
    />
  ) : screen === 'machine' ? (
    <MachineDetailsScreen
      session={session}
      onBack={() => setScreen('dashboard')}
    />
  ) : screen === 'machineSettings' ? (
    <MachineSettingsScreen
      session={session}
      onBack={() => setScreen('dashboard')}
    />
  ) : screen === 'settings' ? (
    <SettingsScreen onBack={() => setScreen('dashboard')} onLogout={logout} />
  ) : screen === 'profile' ? (
    <ProfileScreen session={session} onBack={() => setScreen('dashboard')} />
  ) : (
    <DashboardScreen
      session={session}
      onLogout={logout}
      onMembers={() => setScreen('members')}
      onMachineDetails={() => setScreen('machine')}
      onMachineSettings={() => setScreen('machineSettings')}
      onProfile={() => setScreen('profile')}
    />
  );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.background}
        />
        {body}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  authContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: wp(spacing.xl),
    paddingVertical: hp(spacing.xl),
  },
  brand: { alignItems: 'center', marginBottom: hp(28), gap: hp(6) },
  brandIcon: {
    width: wp(62),
    height: hp(62),
    borderRadius: wp(18),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(10),
  },
  formTitle: { marginBottom: hp(4) },
  formHint: { marginBottom: hp(18) },
  formField: { marginBottom: hp(12) },
  mobileHint: { marginTop: hp(-6), marginBottom: hp(12) },
  submitButton: { marginTop: hp(4) },
  modeButton: { marginTop: hp(10) },
  demoHint: { marginTop: hp(18), lineHeight: hp(17) },
  loader: { flex: 1 },
});

export default App;
