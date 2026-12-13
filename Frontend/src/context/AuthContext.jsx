import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { clearStoredToken, getStoredToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(Boolean(getStoredToken()));
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [creditSystemEnabled, setCreditSystemEnabled] = useState(true);

  const persistToken = (newToken, remember = true) => {
    clearStoredToken();
    if (newToken) {
      if (remember) {
        localStorage.setItem('skillswap_token', newToken);
      } else {
        sessionStorage.setItem('skillswap_token', newToken);
      }
    }
    setToken(newToken);
  };

  const refreshUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setUnreadNotifications(data.unreadNotifications || 0);
      setUnreadMessages(data.unreadMessages || 0);
      setCreditSystemEnabled(data.creditSystemEnabled !== false);
      return data.user;
    } catch {
      clearStoredToken();
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password, remember = true) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistToken(data.token, remember);
    setUser(data.user);
    setCreditSystemEnabled(data.creditSystemEnabled !== false);
    await refreshUser();
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    persistToken(data.token, true);
    setUser(data.user);
    setCreditSystemEnabled(data.creditSystemEnabled !== false);
    return data;
  };

  const logout = () => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setUnreadNotifications(0);
    setUnreadMessages(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        unreadNotifications,
        setUnreadNotifications,
        unreadMessages,
        setUnreadMessages,
        creditSystemEnabled,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
