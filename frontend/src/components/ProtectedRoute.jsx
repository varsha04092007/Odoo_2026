import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const safeJsonParse = (val) => {
  if (!val || val === 'undefined' || val === 'null') return null;
  try {
    return JSON.parse(val);
  } catch (e) {
    return null;
  }
};

const ProtectedRoute = ({ allowedRoles }) => {
  const { user: contextUser, loading } = useAuth();

  // Fallback to safe JSON parse from localStorage if context state hasn't flushed yet
  const user = contextUser || safeJsonParse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-400">Loading Application...</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect based on user role if trying to access unauthorized route
    return <Navigate to={user.role === 'HR/Admin' ? '/admin/dashboard' : '/employee/dashboard'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
