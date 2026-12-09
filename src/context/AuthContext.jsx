import React, { createContext, useContext, useEffect, useState } from 'react';
import { AVATAR_IMAGES } from '../assets/images';
import {
  getStoredItem,
  removeStoredItem,
  setStoredItem,
  STORAGE_KEYS,
} from '../utils/storage';

const AuthContext = createContext(null);

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@aureliabistro.com',
  password: 'Admin@123',
};

const DEFAULT_DEMO_USERS = [
  {
    id: 'usr-admin-1',
    fullName: 'Alexandra Sterling',
    email: DEMO_ADMIN_CREDENTIALS.email,
    phone: '+1 (212) 555-0199',
    password: DEMO_ADMIN_CREDENTIALS.password,
    role: 'Executive Admin',
    avatar: AVATAR_IMAGES[0],
    createdAt: '2026-01-01T09:00:00Z',
  },
];

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const saved = getStoredItem(STORAGE_KEYS.USERS, null);
    if (saved && Array.isArray(saved) && saved.length > 0) return saved;
    setStoredItem(STORAGE_KEYS.USERS, DEFAULT_DEMO_USERS);
    return DEFAULT_DEMO_USERS;
  });

  const [user, setUser] = useState(() => getStoredItem(STORAGE_KEYS.AUTH_USER, null));
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.USERS, users);
  }, [users]);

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

  // Structured asynchronously so a real REST/GraphQL backend can replace this cleanly
  const login = async ({ email, password, remember = true }) => {
    setAuthLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 420));
    const normalizedEmail = email.trim().toLowerCase();
    const matched = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    setAuthLoading(false);
    if (!matched) {
      throw new Error('Invalid email or password. Try the demo admin credentials below.');
    }
    persistSession(matched, remember);
    return matched;
  };

  const register = async ({ fullName, email, phone, password }) => {
    setAuthLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 480));
    const normalizedEmail = email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      setAuthLoading(false);
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      role: 'Restaurant Manager',
      avatar: AVATAR_IMAGES[Math.floor(Math.random() * AVATAR_IMAGES.length)],
      createdAt: new Date().toISOString(),
    };
    const nextUsers = [...users, newUser];
    setUsers(nextUsers);
    setAuthLoading(false);
    persistSession(newUser, true);
    return newUser;
  };

  const loginWithGoogleDemo = async () => {
    setAuthLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 450));
    const admin = users[0] || DEFAULT_DEMO_USERS[0];
    setAuthLoading(false);
    persistSession(admin, true);
    return admin;
  };

  const updateProfile = ({ fullName, email, phone, avatar }) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      fullName: fullName ?? user.fullName,
      email: email ?? user.email,
      phone: phone ?? user.phone,
      avatar: avatar ?? user.avatar,
    };
    setUser(updatedUser);
    setStoredItem(STORAGE_KEYS.AUTH_USER, updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, ...updatedUser } : u))
    );
  };

  const updatePassword = ({ currentPassword, newPassword }) => {
    if (!user) throw new Error('Not authenticated.');
    const record = users.find((u) => u.id === user.id);
    if (!record || record.password !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, password: newPassword } : u))
    );
  };

  const logout = () => {
    setUser(null);
    removeStoredItem(STORAGE_KEYS.AUTH_USER);
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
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

