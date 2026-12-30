import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/lib/constants';
import { safeJsonParse } from '@/lib/utils';
import type { AdminUser, UserProfile } from '@/types';

interface AuthContextValue {
  user: UserProfile | null;
  displayName: string;
  isUserAuthenticated: boolean;
  loginUser: (userData: UserProfile) => void;
  updateUser: (partial: Partial<UserProfile>) => void;
  logoutUser: () => void;

  admin: AdminUser | null;
  isAdminAuthenticated: boolean;
  loginAdmin: (adminData: AdminUser) => void;
  logoutAdmin: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadInitialUser(): UserProfile | null {
  const current = safeJsonParse<UserProfile | null>(STORAGE_KEYS.USER, null);
  if (current && (current.mobileno || current.username)) return current;

  // One-time migration from legacy { [mobileno]: userData } format
  const legacy = safeJsonParse<Record<string, UserProfile>>(STORAGE_KEYS.LEGACY_USER, {});
  const first = Object.values(legacy)[0];
  if (first && (first.mobileno || first.username)) {
    return first;
  }
  return null;
}

function loadInitialAdmin(): AdminUser | null {
  const current = safeJsonParse<AdminUser | null>(STORAGE_KEYS.ADMIN, null);
  if (current && (current.emailid || current.adminname)) return current;

  const legacy = safeJsonParse<AdminUser | null>(STORAGE_KEYS.LEGACY_ADMIN, null);
  if (legacy && (legacy.emailid || legacy.adminname)) return legacy;
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(loadInitialUser);
  const [admin, setAdmin] = useState<AdminUser | null>(loadInitialAdmin);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
      localStorage.removeItem(STORAGE_KEYS.LEGACY_USER);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [user]);

  useEffect(() => {
    try {
      if (admin) {
        localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(admin));
      } else {
        localStorage.removeItem(STORAGE_KEYS.ADMIN);
      }
      localStorage.removeItem(STORAGE_KEYS.LEGACY_ADMIN);
    } catch {
      // Ignore storage errors
    }
  }, [admin]);

  const loginUser = useCallback((userData: UserProfile) => {
    setUser(userData);
  }, []);

  const updateUser = useCallback((partial: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : (partial as UserProfile)));
  }, []);

  const logoutUser = useCallback(() => {
    setUser(null);
  }, []);

  const loginAdmin = useCallback((adminData: AdminUser) => {
    setAdmin(adminData);
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdmin(null);
  }, []);

  const displayName = useMemo(() => {
    const raw = user?.username?.trim();
    if (!raw) return '';
    return raw.split(/\s+/)[0] || '';
  }, [user?.username]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      displayName,
      isUserAuthenticated: Boolean(user?.mobileno),
      loginUser,
      updateUser,
      logoutUser,
      admin,
      isAdminAuthenticated: Boolean(admin?.emailid || admin?.adminname),
      loginAdmin,
      logoutAdmin,
    }),
    [user, displayName, loginUser, updateUser, logoutUser, admin, loginAdmin, logoutAdmin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an <AuthProvider>');
  return ctx;
}
