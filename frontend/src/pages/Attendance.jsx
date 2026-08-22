import React, { useState, useEffect } from 'react';
import { getMyAttendance, checkIn, checkOut } from '../services/attendanceService';
import { Clock, LogIn, LogOut, CheckCircle, Calendar, Filter, AlertCircle, AlertTriangle } from 'lucide-react';

const Attendance = () => {
  const [todayRecord, setTodayRecord] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const data = await getMyAttendance();
      setTodayRecord(data.todayRecord);
      setHistory(data.history || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      setMsg({ type: '', text: '' });
      const res = await checkIn();
      setMsg({ type: 'success', text: res.message || 'Checked in successfully!' });
      await fetchAttendance();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Check-in failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      setMsg({ type: '', text: '' });
      const res = await checkOut();
      setMsg({ type: 'success', text: res.message || 'Checked out successfully!' });
      await fetchAttendance();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Check-out failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const filteredHistory = history.filter((rec) => {
    if (statusFilter === 'All') return true;
    return rec.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <Clock className="w-6 h-6 text-indigo-400" /> Attendance Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">Track daily check-ins, check-outs, and working hours</p>
        </div>

        {/* Punch Controls */}
        <div className="flex items-center gap-3">
          {!todayRecord?.checkIn ? (
            <button
              onClick={handleCheckIn}
              disabled={actionLoading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-600/30 flex items-center gap-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" /> Check In Now
            </button>
          ) : !todayRecord?.checkOut ? (
            <button
              onClick={handleCheckOut}
              disabled={actionLoading}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-rose-600/30 flex items-center gap-2 disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" /> Check Out Now
            </button>
          ) : (
            <div className="px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Day Complete ({todayRecord.totalHours} hrs)
            </div>
          )}
        </div>
      </div>

      {msg.text && (
        <div
          className={`p-4 rounded-2xl text-xs font-medium flex items-center gap-2 ${
            msg.type === 'success'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
          }`}
        >
          {msg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Attendance History Table Card */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
          <h2 className="font-bold text-slate-100 text-base">Attendance History Logs</h2>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-700/60 overflow-x-auto text-xs">
            {['All', 'Present', 'Half-day', 'Absent', 'Leave'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                  statusFilter === status
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading attendance logs...</div>
        ) : filteredHistory.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No attendance records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Check In</th>
                  <th className="p-3">Check Out</th>
                  <th className="p-3 text-right">Total Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {filteredHistory.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-700/20 transition">
                    <td className="p-3 font-semibold text-slate-200">{rec.date}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          rec.status === 'Present'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : rec.status === 'Half-day'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            : rec.status === 'Leave'
                            ? 'bg-sky-500/20 text-sky-400 border-sky-500/30'
                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-emerald-400">
                      {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td className="p-3 font-mono text-rose-400">
                      {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td className="p-3 font-mono text-right font-bold text-slate-200">{rec.totalHours || 0} hrs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default Attendance;
