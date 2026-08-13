import React, { createContext, useContext, useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';

const AuthContext = createContext(null);

const normalizeUser = (value) => {
  if (!value) return null;

  return {
    ...value,
    id: value.id || value._id,
    role: value.role ? String(value.role).toUpperCase() : 'USER',
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('cm_user') || localStorage.getItem('user');
    const storedToken = localStorage.getItem('cm_token') || localStorage.getItem('token');

    if (storedUser && storedToken) {
      try {
        const parsedUser = normalizeUser(JSON.parse(storedUser));
        setUser(parsedUser);
        localStorage.setItem('cm_user', JSON.stringify(parsedUser));
        localStorage.setItem('cm_token', storedToken);
      } catch (err) {
        console.error('Failed to parse stored user:', err);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.auth.login(email, password);
      const normalizedUser = normalizeUser(data.user);
      setUser(normalizedUser);
      localStorage.setItem('cm_token', data.token);
      localStorage.setItem('cm_user', JSON.stringify(normalizedUser));
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      return normalizedUser;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role = 'USER') => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.auth.register({ name, email, password, role });
      const normalizedUser = normalizeUser(data.user);
      setUser(normalizedUser);
      localStorage.setItem('cm_token', data.token);
      localStorage.setItem('cm_user', JSON.stringify(normalizedUser));
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      return normalizedUser;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cm_token');
    localStorage.removeItem('cm_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    loading,
    error,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-100 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <p className="text-sm font-medium tracking-wide text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = String(user?.role || '').toUpperCase();
    const upperAllowedRoles = allowedRoles.map((r) => String(r).toUpperCase());
    if (!upperAllowedRoles.includes(userRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

export default AuthContext;
