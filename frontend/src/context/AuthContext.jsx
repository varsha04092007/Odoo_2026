import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, loginUser } from '../services/authService';

const AuthContext = createContext();

const safeJsonParse = (val) => {
  if (!val || val === 'undefined' || val === 'null') return null;
  try {
    return JSON.parse(val);
  } catch (e) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => safeJsonParse(localStorage.getItem('user')));
  const [employee, setEmployee] = useState(() => safeJsonParse(localStorage.getItem('employee')));
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const currentToken = localStorage.getItem('token');
      if (!currentToken) {
        setLoading(false);
        return;
      }
      const data = await getCurrentUser();
      if (data && data.user) {
        setUser(data.user);
        setEmployee(data.employee || null);
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.employee) {
          localStorage.setItem('employee', JSON.stringify(data.employee));
        }
      }
    } catch (err) {
      console.error('Failed to load user info:', err);
      // Only log out if explicitly unauthorized (401)
      if (err.response && err.response.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    if (data.success && data.token) {
      setToken(data.token);
      setUser(data.user);
      setEmployee(data.employee || null);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (data.employee) {
        localStorage.setItem('employee', JSON.stringify(data.employee));
      }
    }
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setEmployee(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('employee');
  };

  const updateUserEmployeeState = (updatedEmployee) => {
    setEmployee(updatedEmployee);
    localStorage.setItem('employee', JSON.stringify(updatedEmployee));
  };

  const isAdmin = user?.role === 'HR/Admin';
  const isEmployee = user?.role === 'Employee';

  return (
    <AuthContext.Provider
      value={{
        user,
        employee,
        token,
        loading,
        login,
        logout,
        fetchMe,
        updateUserEmployeeState,
        isAdmin,
        isEmployee,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
