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
  token: string | null;
  displayName: string;
  isUserAuthenticated: boolean;
  loginUser: (userData: UserProfile, jwtToken?: string) => void;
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
  if (current && (current.mobileno || current.emailid || current.username)) return current;

  const legacy = safeJsonParse<Record<string, UserProfile>>(STORAGE_KEYS.LEGACY_USER, {});
  const first = Object.values(legacy)[0];
  if (first && (first.mobileno || first.emailid || first.username)) {
    return first;
  }
  return null;
}

function loadInitialToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.TOKEN) || null;
  } catch {
    return null;
  }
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
  const [token, setToken] = useState<string | null>(loadInitialToken);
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
      if (token) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      } else {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
      }
    } catch {
      // Ignore storage errors
    }
  }, [token]);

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

  const loginUser = useCallback((userData: UserProfile, jwtToken?: string) => {
    setUser(userData);
    if (jwtToken) setToken(jwtToken);
  }, []);

  const updateUser = useCallback((partial: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : (partial as UserProfile)));
  }, []);

  const logoutUser = useCallback(() => {
    setUser(null);
    setToken(null);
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
      token,
      displayName,
      isUserAuthenticated: Boolean(user && (user.emailid || user.mobileno)),
      loginUser,
      updateUser,
      logoutUser,
      admin,
      isAdminAuthenticated: Boolean(admin?.emailid || admin?.adminname),
      loginAdmin,
      logoutAdmin,
    }),
    [user, token, displayName, loginUser, updateUser, logoutUser, admin, loginAdmin, logoutAdmin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an <AuthProvider>');
  return ctx;
}
