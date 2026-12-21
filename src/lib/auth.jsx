import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loadState, saveState } from './storage';
import { uid } from './format';

const AuthContext = createContext(null);

const USERS_KEY = 'sw_auth_users';
const SESSION_KEY = 'sw_auth_session';

const simpleHash = async (text) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

const getStoredUsers = () => {
  const users = loadState(USERS_KEY, []);
  return users || [];
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionId = loadState(SESSION_KEY, null);
    if (sessionId) {
      const users = getStoredUsers();
      const found = users.find((u) => u.id === sessionId);
      if (found) {
        setUser({ id: found.id, email: found.email, name: found.name });
      }
    }
    setLoading(false);
  }, []);

  const signUp = useCallback(async (email, password, name) => {
    const users = getStoredUsers();
    const normalizedEmail = email.toLowerCase().trim();
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists. Try signing in.');
    }
    const hashed = await simpleHash(password + normalizedEmail);
    const newUser = {
      id: uid(),
      email: normalizedEmail,
      name: name || normalizedEmail.split('@')[0],
      passwordHash: hashed,
      createdAt: new Date().toISOString(),
    };
    const updated = [...users, newUser];
    saveState(USERS_KEY, updated);
    saveState(SESSION_KEY, newUser.id);
    setUser({ id: newUser.id, email: newUser.email, name: newUser.name });
    return { id: newUser.id, email: newUser.email };
  }, []);

  const signIn = useCallback(async (email, password) => {
    const users = getStoredUsers();
    const normalizedEmail = email.toLowerCase().trim();
    const found = users.find((u) => u.email === normalizedEmail);
    if (!found) {
      throw new Error('No account found with this email. Try creating one.');
    }
    const hashed = await simpleHash(password + normalizedEmail);
    if (found.passwordHash !== hashed) {
      throw new Error('Incorrect email or password');
    }
    saveState(SESSION_KEY, found.id);
    setUser({ id: found.id, email: found.email, name: found.name });
    return { id: found.id, email: found.email };
  }, []);

  const signOut = useCallback(async () => {
    saveState(SESSION_KEY, null);
    setUser(null);
  }, []);

  const value = {
    session: user ? { user } : null,
    user,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
