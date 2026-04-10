import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page load
  useEffect(() => {
    const stored = localStorage.getItem('pharmacore_user');
    const token  = localStorage.getItem('pharmacore_token');
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('pharmacore_token', data.token);
    localStorage.setItem('pharmacore_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('pharmacore_token');
    localStorage.removeItem('pharmacore_user');
    setUser(null);
  };

  // Role helpers
  const isAdmin      = user?.role === 'admin';
  const isPharmacist = user?.role === 'pharmacist';
  const canEdit      = isAdmin || isPharmacist;

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin, isPharmacist, canEdit }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
