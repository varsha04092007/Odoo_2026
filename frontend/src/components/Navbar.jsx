import React from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationPanel from './NotificationPanel';
import { LogOut, User as UserIcon, Shield, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ toggleSidebar, isSidebarOpen }) => {
  const { user, employee, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-slate-800/90 border-b border-slate-700/80 backdrop-blur sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg bg-slate-700/50"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <Link to={isAdmin ? "/admin/dashboard" : "/employee/dashboard"} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-500/30">
            E
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-base leading-tight tracking-wide">
              EmpPulse <span className="text-indigo-400 font-medium text-xs">EMS</span>
            </h1>
            <p className="text-[10px] text-slate-400 hidden sm:block">Employee Management Suite</p>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <NotificationPanel />

        <div className="h-6 w-px bg-slate-700 hidden sm:block"></div>

        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-700/50 transition group"
          >
            {employee?.profilePicture ? (
              <img
                src={employee.profilePicture}
                alt={employee.fullName}
                className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500/50 group-hover:border-indigo-400"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-indigo-400 font-bold">
                {employee?.fullName ? employee.fullName.charAt(0) : 'U'}
              </div>
            )}
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-200 group-hover:text-white leading-none mb-1">
                {employee?.fullName || user?.employeeId}
              </p>
              <div className="flex items-center gap-1">
                {isAdmin ? (
                  <span className="bg-purple-500/20 text-purple-300 text-[10px] px-1.5 py-0.5 rounded font-medium border border-purple-500/30 flex items-center gap-0.5">
                    <Shield className="w-2.5 h-2.5" /> HR/Admin
                  </span>
                ) : (
                  <span className="bg-indigo-500/20 text-indigo-300 text-[10px] px-1.5 py-0.5 rounded font-medium border border-indigo-500/30 flex items-center gap-0.5">
                    <UserIcon className="w-2.5 h-2.5" /> Employee
                  </span>
                )}
              </div>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition border border-transparent hover:border-red-500/20"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
