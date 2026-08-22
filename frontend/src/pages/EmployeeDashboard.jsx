import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { checkIn, checkOut, getMyAttendance } from '../services/attendanceService';
import { getMyLeaves } from '../services/leaveService';
import StatCard from '../components/StatCard';
import { Link } from 'react-router-dom';
import {
  User,
  Clock,
  CalendarDays,
  DollarSign,
  LogOut,
  CheckCircle,
  LogIn,
  AlertCircle,
  Briefcase,
  Building,
  Sparkles,
  ArrowUpRight,
  CreditCard
} from 'lucide-react';

const EmployeeDashboard = () => {
  const { employee, user, logout } = useAuth();

  const [todayRecord, setTodayRecord] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState({ paid: 0, sick: 0, unpaid: 0 });
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [attData, leaveData] = await Promise.all([
        getMyAttendance(),
        getMyLeaves(),
      ]);

      setTodayRecord(attData.todayRecord);
      setAttendanceHistory(attData.history || []);
      setLeaveBalance(leaveData.leaveBalance || { paid: 0, sick: 0, unpaid: 0 });
      setRecentLeaves(leaveData.leaves || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      setMessage({ type: '', text: '' });
      const res = await checkIn();
      setMessage({ type: 'success', text: res.message || 'Checked in successfully!' });
      await fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Check-in failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      setMessage({ type: '', text: '' });
      const res = await checkOut();
      setMessage({ type: 'success', text: res.message || 'Checked out successfully!' });
      await fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Check-out failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const quickAccess = [
    { title: 'My Profile', path: '/profile', icon: User, color: 'indigo' },
    { title: 'Attendance', path: '/attendance', icon: Clock, color: 'emerald' },
    { title: 'Leave Requests', path: '/leave', icon: CalendarDays, color: 'amber' },
    { title: 'Payroll Slips', path: '/payroll', icon: DollarSign, color: 'purple' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900/90 via-slate-800 to-purple-900/80 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <Sparkles className="w-4 h-4" /> Welcome back to your portal
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-100 tracking-tight">
              {employee?.fullName || 'Employee'}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-700/60">
                <CreditCard className="w-3.5 h-3.5 text-indigo-400" /> ID: {user?.employeeId}
              </span>
              <span className="flex items-center gap-1 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-700/60">
                <Building className="w-3.5 h-3.5 text-purple-400" /> {employee?.department || 'Engineering'}
              </span>
              <span className="flex items-center gap-1 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-700/60">
                <Briefcase className="w-3.5 h-3.5 text-sky-400" /> {employee?.designation || 'Team Member'}
              </span>
            </div>
          </div>

          {/* Today's Punch Widget */}
          <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-700/80 shadow-lg min-w-[280px]">
            <p className="text-xs text-slate-400 font-semibold uppercase mb-2">Today's Attendance Status</p>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-slate-200">
                {todayRecord?.checkIn && todayRecord?.checkOut
                  ? 'Checked Out'
                  : todayRecord?.checkIn
                  ? 'Checked In'
                  : 'Not Checked In'}
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                  todayRecord?.checkIn
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                }`}
              >
                {todayRecord?.status || 'Pending'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!todayRecord?.checkIn ? (
                <button
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" /> Punch Check-In
                </button>
              ) : !todayRecord?.checkOut ? (
                <button
                  onClick={handleCheckOut}
                  disabled={actionLoading}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/30 flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" /> Punch Check-Out
                </button>
              ) : (
                <div className="text-xs text-emerald-400 font-medium flex items-center gap-1 mx-auto py-1">
                  <CheckCircle className="w-4 h-4" /> Day Completed ({todayRecord.totalHours} hrs)
                </div>
              )}
            </div>
          </div>
        </div>

        {message.text && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}
          >
            {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{message.text}</span>
          </div>
        )}
      </div>

      {/* Quick Access Cards Grid */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Quick Navigation Portal</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickAccess.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.path}
                to={card.path}
                className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/50 p-4 rounded-2xl transition group shadow-lg flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl border border-indigo-500/20 group-hover:scale-110 transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition" />
                </div>
                <span className="font-semibold text-xs text-slate-200 group-hover:text-white">{card.title}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Leave Balances Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Paid Leave Balance"
          value={`${leaveBalance.paid || 0} Days`}
          icon={CalendarDays}
          color="emerald"
          subtitle="Annual Allocated Paid Time-Off"
        />
        <StatCard
          title="Sick Leave Balance"
          value={`${leaveBalance.sick || 0} Days`}
          icon={CalendarDays}
          color="amber"
          subtitle="Medical / Health Leaves"
        />
        <StatCard
          title="Unpaid Days Taken"
          value={`${leaveBalance.unpaid || 0} Days`}
          icon={CalendarDays}
          color="rose"
          subtitle="Extra time off without pay"
        />
      </div>

      {/* Tables Row: Recent Leave Requests & Attendance Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Leave Requests */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-indigo-400" /> Recent Leave Applications
            </h3>
            <Link to="/leave" className="text-xs text-indigo-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-700/80">
                <tr>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Duration</th>
                  <th className="pb-2 font-medium">Days</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {recentLeaves.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-500">
                      No leave applications yet.
                    </td>
                  </tr>
                ) : (
                  recentLeaves.slice(0, 4).map((l) => (
                    <tr key={l._id}>
                      <td className="py-3 font-semibold text-slate-200">{l.leaveType}</td>
                      <td className="py-3 text-slate-400">
                        {new Date(l.startDate).toLocaleDateString()} - {new Date(l.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 font-mono">{l.numberOfDays}d</td>
                      <td className="py-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            l.status === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : l.status === 'Rejected'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Attendance Activity */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" /> Recent Punch Activity
            </h3>
            <Link to="/attendance" className="text-xs text-indigo-400 hover:underline">
              Full Logs
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-700/80">
                <tr>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">In Time</th>
                  <th className="pb-2 font-medium">Out Time</th>
                  <th className="pb-2 font-medium text-right">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {attendanceHistory.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-500">
                      No attendance activity logged yet.
                    </td>
                  </tr>
                ) : (
                  attendanceHistory.slice(0, 4).map((att) => (
                    <tr key={att._id}>
                      <td className="py-3 font-semibold text-slate-200">{att.date}</td>
                      <td className="py-3 text-emerald-400 font-mono">
                        {att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </td>
                      <td className="py-3 text-rose-400 font-mono">
                        {att.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </td>
                      <td className="py-3 font-mono text-right">{att.totalHours || 0} hrs</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

export default EmployeeDashboard;
