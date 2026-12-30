import {useCallback, useEffect, useState} from 'react';
import {clearSession, readSession, saveSession} from '../services/secureSessionService';
import * as AuthService from '../services/AuthService';
import {setUnauthorizedHandler} from '../common/api';
import {removeItem} from '../services/storageService';
import {STORAGE_KEYS} from '../constants/storageKeys';

const expiryTime = value => typeof value === 'number' ? value : Date.parse(value);

export const useAuth = () => {
  const [session, setSession] = useState(null);
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    let mounted = true;
    const restore = async () => {
      const saved = await readSession();
      if (!saved) {
        if (mounted) setRestoring(false);
        return;
      }
      try {
        const expiry = expiryTime(saved.expiresAt);
        const active = Number.isFinite(expiry) && expiry > Date.now() + 60000
          ? saved
          : await AuthService.refreshSession(saved);
        await saveSession(active);
        if (mounted) setSession(active);
      } catch (error) {
        await clearSession();
      } finally {
        if (mounted) setRestoring(false);
      }
    };
    restore();
    return () => {mounted = false;};
  }, []);

  useEffect(() => {
    if (!session?.expiresAt) return undefined;
    const expiry = expiryTime(session.expiresAt);
    if (!Number.isFinite(expiry)) return undefined;
    const timeout = setTimeout(async () => {
      try {
        const refreshed = await AuthService.refreshSession(session);
        await saveSession(refreshed);
        setSession(current => current?.refreshToken === session.refreshToken ? refreshed : current);
      } catch (error) {
        await clearSession();
        setSession(null);
      }
    }, Math.max(0, expiry - Date.now() - 60000));
    return () => clearTimeout(timeout);
  }, [session]);

  useEffect(() => {
    setUnauthorizedHandler(async () => {
      await clearSession();
      setSession(null);
    });
    return () => setUnauthorizedHandler(undefined);
  }, []);

  const signIn = useCallback(async credentials => {
    const nextSession = await AuthService.login(credentials);
    await saveSession(nextSession);
    setSession(nextSession);
    return nextSession;
  }, []);

  const signUp = useCallback(async credentials => {
    const nextSession = await AuthService.register(credentials);
    await saveSession(nextSession);
    setSession(nextSession);
    return nextSession;
  }, []);

  const signOut = useCallback(async () => {
    await Promise.all([clearSession(), removeItem(STORAGE_KEYS.selectedGsm)]);
    setSession(null);
  }, []);

  return {session, restoring, signIn, signUp, signOut};
};

export default useAuth;
