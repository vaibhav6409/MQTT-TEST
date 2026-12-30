import {useCallback, useEffect, useState} from 'react';
import {clearSession, readSession, saveSession} from '../services/secureSessionService';
import * as AuthService from '../services/AuthService';
import {setUnauthorizedHandler} from '../services/apiClient';
import {removeItem} from '../services/storageService';
import {STORAGE_KEYS} from '../constants/storageKeys';

export const useAuth = () => {
  const [session, setSession] = useState(null);
  const [restoring, setRestoring] = useState(true);
  useEffect(() => {
    let mounted = true;
    readSession().then(saved => {
      const savedExpiry = typeof saved?.expiresAt === 'number' ? saved.expiresAt : Date.parse(saved?.expiresAt);
      if (mounted && Number.isFinite(savedExpiry) && savedExpiry > Date.now()) setSession(saved);
      else if (saved) clearSession();
      if (mounted) setRestoring(false);
    });
    return () => { mounted = false; };
  }, []);
  useEffect(() => {
    if (!session?.expiresAt) return undefined;
    const expiry = typeof session.expiresAt === 'number' ? session.expiresAt : Date.parse(session.expiresAt);
    if (!Number.isFinite(expiry)) return undefined;
    const timeout = setTimeout(async () => {
      try {
        const refreshed = await AuthService.refreshSession(session);
        await saveSession(refreshed.data);
        setSession(current => current?.accessToken === session.accessToken ? refreshed.data : current);
      } catch (error) {
        await clearSession();
        setSession(null);
      }
    }, Math.max(0, expiry - Date.now() - 60000));
    return () => clearTimeout(timeout);
  }, [session]);
  useEffect(() => {
    setUnauthorizedHandler(async () => {await clearSession(); setSession(null);});
    return () => setUnauthorizedHandler(undefined);
  }, []);
  const signIn = useCallback(async credentials => {
    const result = await AuthService.login(credentials);
    await saveSession(result.data);
    setSession(result.data);
    return result.data;
  }, []);
  const signUp = useCallback(async credentials => {
    const result = await AuthService.register(credentials);
    await saveSession(result.data);
    setSession(result.data);
    return result.data;
  }, []);
  const signOut = useCallback(async () => {
    try { if (session) await AuthService.logout(session); }
    catch (error) { if (__DEV__) console.warn('Server logout was unavailable', error?.message || error); }
    finally { await Promise.all([clearSession(), removeItem(STORAGE_KEYS.selectedGsm)]); setSession(null); }
  }, [session]);
  return {session, restoring, signIn, signUp, signOut};
};
export default useAuth;
