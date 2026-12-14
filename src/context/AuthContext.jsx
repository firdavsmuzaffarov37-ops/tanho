import React, { createContext, useContext, useEffect, useState } from 'react';
import { AVATAR_IMAGES } from '../assets/images';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  getStoredItem,
  removeStoredItem,
  setStoredItem,
  STORAGE_KEYS,
} from '../utils/storage';

const AuthContext = createContext(null);

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@gmail.com',
  password: 'admin123',
};

export const ADMIN_EMAILS = ['admin@gmail.com'];

const isAdminUser = (u) => {
  if (!u) return false;
  const role = String(u.role || '').toLowerCase();
  const email = String(u.email || '').toLowerCase();
  return role === 'executive admin' || role === 'admin' || ADMIN_EMAILS.includes(email);
};
const DEFAULT_DEMO_USERS = [
  {
    id: 'usr-admin-0',
    fullName: 'Tanho Admin',
    email: 'admin@gmail.com',
    phone: '+998 (71) 200-01-99',
    password: 'admin123',
    role: 'Executive Admin',
    avatar: AVATAR_IMAGES[0],
    createdAt: '2026-01-01T09:00:00Z',
  },
  {
    id: 'usr-admin-1',
    fullName: 'Tanho Admin',
    email: 'admin@tanho.uz',
    phone: '+998 (71) 200-01-99',
    password: 'Admin@123',
    role: 'Executive Admin',
    avatar: AVATAR_IMAGES[0],
    createdAt: '2026-01-01T09:00:00Z',
  },
  {
    id: 'usr-admin-2',
    fullName: 'Alexandra Sterling',
    email: 'admin@aureliabistro.com',
    phone: '+998 (71) 200-01-99',
    password: 'Admin@123',
    role: 'Executive Admin',
    avatar: AVATAR_IMAGES[0],
    createdAt: '2026-01-01T09:00:00Z',
  },
];

const mapSupabaseUser = (sbUser) => {
  if (!sbUser) return null;
  const meta = sbUser.user_metadata || {};
  return {
    id: sbUser.id,
    fullName: meta.full_name || meta.name || sbUser.email?.split('@')[0] || 'Admin',
    email: sbUser.email || '',
    phone: meta.phone || sbUser.phone || '',
    role:
      meta.role ||
      (ADMIN_EMAILS.includes((sbUser.email || '').toLowerCase()) ? 'Executive Admin' : 'Customer'),
    avatar: meta.avatar_url || AVATAR_IMAGES[0],
    createdAt: sbUser.created_at || new Date().toISOString(),
    provider: 'supabase',
  };
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const saved = getStoredItem(STORAGE_KEYS.USERS, null);
    if (saved && Array.isArray(saved) && saved.length > 0) {
      const merged = [...saved];
      DEFAULT_DEMO_USERS.forEach((defUser) => {
        if (!merged.some((u) => u.email.toLowerCase() === defUser.email.toLowerCase())) {
          merged.unshift(defUser);
        }
      });
      setStoredItem(STORAGE_KEYS.USERS, merged);
      return merged;
    }
    setStoredItem(STORAGE_KEYS.USERS, DEFAULT_DEMO_USERS);
    return DEFAULT_DEMO_USERS;
  });

  const [user, setUser] = useState(() => getStoredItem(STORAGE_KEYS.AUTH_USER, null));
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.USERS, users);
  }, [users]);

  // Listen for active Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data?.session?.user) {
        const mapped = mapSupabaseUser(data.session.user);
        setUser(mapped);
        setStoredItem(STORAGE_KEYS.AUTH_USER, mapped);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user);
        setUser(mapped);
        setStoredItem(STORAGE_KEYS.AUTH_USER, mapped);
      } else {
        setUser((prev) => {
          if (prev?.provider === 'supabase') {
            removeStoredItem(STORAGE_KEYS.AUTH_USER);
            return null;
          }
          return prev;
        });
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const persistSession = (sessionUser, remember = true) => {
    const safeUser = { ...sessionUser };
    delete safeUser.password;
    setUser(safeUser);
    if (remember) {
      setStoredItem(STORAGE_KEYS.AUTH_USER, safeUser);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(safeUser));
      setStoredItem(STORAGE_KEYS.AUTH_USER, safeUser);
    }
  };

  const login = async ({ email, password, remember = true }) => {
    setAuthLoading(true);
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '').trim();

    // 1. Admin account check: admin@gmail.com / admin123 -> Admin Panel
    if (normalizedEmail === DEMO_ADMIN_CREDENTIALS.email) {
      if (cleanPassword === DEMO_ADMIN_CREDENTIALS.password) {
        const adminAccount = {
          ...DEFAULT_DEMO_USERS[0],
          role: 'Executive Admin',
          provider: 'local',
        };
        setAuthLoading(false);
        persistSession(adminAccount, remember);
        return { ...adminAccount, isAdmin: true };
      }
      setAuthLoading(false);
      throw new Error('Admin paroli notoʻgʻri. Qaytadan tekshirib koʻring.');
    }

    // 2. Non-admin account: try Supabase Auth first, then enter Restaurant site as Customer
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password: cleanPassword,
        });
        if (!error && data?.user) {
          const mapped = { ...mapSupabaseUser(data.user), role: 'Customer' };
          setAuthLoading(false);
          persistSession(mapped, remember);
          return { ...mapped, isAdmin: false };
        }
      } catch {
        // fallback below
      }
    }

    // 3. Local customer session -> redirects to Restaurant site (/)
    const existingLocal = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existingLocal && existingLocal.password !== cleanPassword) {
      setAuthLoading(false);
      throw new Error('Email yoki parol notoʻgʻri. Qaytadan tekshirib koʻring.');
    }

    const customerAccount = existingLocal
      ? { ...existingLocal, role: 'Customer', provider: 'local' }
      : {
          id: `cust-${Date.now()}`,
          fullName: normalizedEmail.split('@')[0] || 'Mehmon',
          email: normalizedEmail,
          phone: '',
          role: 'Customer',
          avatar: AVATAR_IMAGES[Math.floor(Math.random() * AVATAR_IMAGES.length)],
          createdAt: new Date().toISOString(),
          provider: 'local',
        };

    setAuthLoading(false);
    persistSession(customerAccount, remember);
    return { ...customerAccount, isAdmin: false };
  };

  const register = async ({ fullName, email, phone, password }) => {
    setAuthLoading(true);
    const normalizedEmail = email.trim().toLowerCase();
    const avatar = AVATAR_IMAGES[Math.floor(Math.random() * AVATAR_IMAGES.length)];

    // 1. Register via Supabase Auth
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            role: ADMIN_EMAILS.includes(normalizedEmail) ? 'Executive Admin' : 'Customer',
            avatar_url: avatar,
          },
        },
      });

      if (error) {
        setAuthLoading(false);
        throw new Error(error.message);
      }

      if (data?.user) {
        const mapped = mapSupabaseUser(data.user);
        setAuthLoading(false);
        // If session exists immediately (Confirm Email disabled), log straight in
        if (data.session) {
          persistSession(mapped, true);
          return mapped;
        }
        // If Supabase requires email confirmation, still let user know clearly
        throw new Error(
          'Hisob Supabase’da yaratildi! Kirish uchun elektron pochtangizga yuborilgan tasdiqlash xatini oching.'
        );
      }
    }

    // 2. Local fallback if Supabase is not configured
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      setAuthLoading(false);
      throw new Error('Bu email allaqachon roʻyxatdan oʻtgan.');
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      role: ADMIN_EMAILS.includes(normalizedEmail) ? 'Executive Admin' : 'Customer',
      avatar,
      createdAt: new Date().toISOString(),
      provider: 'local',
    };
    setUsers((prev) => [...prev, newUser]);
    setAuthLoading(false);
    persistSession(newUser, true);
    return newUser;
  };

  const loginWithGoogleDemo = async () => {
    setAuthLoading(true);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/admin/dashboard`,
        },
      });
      setAuthLoading(false);
      if (error) {
        throw new Error('Google orqali kirish hali Supabase sozlamalarida yoqilmagan.');
      }
      return null;
    }
    setAuthLoading(false);
    throw new Error('Faqat admin email va parol orqali kirish mumkin.');
  };

  const updateProfile = async ({ fullName, email, phone, avatar }) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      fullName: fullName ?? user.fullName,
      email: email ?? user.email,
      phone: phone ?? user.phone,
      avatar: avatar ?? user.avatar,
    };

    if (isSupabaseConfigured && supabase && user.provider === 'supabase') {
      await supabase.auth.updateUser({
        email: updatedUser.email !== user.email ? updatedUser.email : undefined,
        data: {
          full_name: updatedUser.fullName,
          phone: updatedUser.phone,
          avatar_url: updatedUser.avatar,
        },
      });
    }

    setUser(updatedUser);
    setStoredItem(STORAGE_KEYS.AUTH_USER, updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, ...updatedUser } : u))
    );
  };

  const updatePassword = async ({ currentPassword, newPassword }) => {
    if (!user) throw new Error('Not authenticated.');

    if (isSupabaseConfigured && supabase && user.provider === 'supabase') {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      return;
    }

    const record = users.find((u) => u.id === user.id);
    if (!record || record.password !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, password: newPassword } : u))
    );
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    removeStoredItem(STORAGE_KEYS.AUTH_USER);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: isAdminUser(user),
        authLoading,
        login,
        register,
        loginWithGoogleDemo,
        updateProfile,
        updatePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
