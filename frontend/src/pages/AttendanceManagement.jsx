import React, { useState, useEffect } from 'react';
import { getAllAttendance, updateAttendanceRecord } from '../services/attendanceService';
import { getAllEmployees } from '../services/employeeService';
import { Clock, Filter, Calendar, Edit3, CheckCircle, AlertCircle, X, Search, ShieldAlert } from 'lucide-react';

const AttendanceManagement = () => {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Filters
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Edit Modal State
  const [editingRecord, setEditingRecord] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const [attData, empData] = await Promise.all([
        getAllAttendance({
          employeeId: selectedEmployee,
          date: selectedDate,
          department: selectedDepartment,
          status: selectedStatus,
        }),
        getAllEmployees(),
      ]);
      setAttendance(attData);
      setEmployees(empData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedEmployee, selectedDate, selectedDepartment, selectedStatus]);

  const handleOpenEdit = (rec) => {
    setEditingRecord(rec);
    setEditFormData({
      status: rec.status,
      checkIn: rec.checkIn ? new Date(rec.checkIn).toISOString().slice(0, 16) : '',
      checkOut: rec.checkOut ? new Date(rec.checkOut).toISOString().slice(0, 16) : '',
      totalHours: rec.totalHours || 0,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setSaveLoading(true);
      await updateAttendanceRecord(editingRecord._id, {
        status: editFormData.status,
        checkIn: editFormData.checkIn ? new Date(editFormData.checkIn).toISOString() : null,
        checkOut: editFormData.checkOut ? new Date(editFormData.checkOut).toISOString() : null,
        totalHours: Number(editFormData.totalHours),
      });
      setMsg({ type: 'success', text: 'Attendance record updated successfully.' });
      setEditingRecord(null);
      await fetchLogs();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update record.' });
    } finally {
      setSaveLoading(false);
    }
  };

  const departments = Array.from(new Set(employees.map((e) => e.department).filter(Boolean)));

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <Clock className="w-6 h-6 text-emerald-400" /> HR Attendance Control Panel
          </h1>
          <p className="text-xs text-slate-400 mt-1">Monitor company-wide employee attendance logs & manual overrides</p>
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

      {/* Filter Controls Bar */}
      <div className="bg-slate-800/90 border border-slate-700/80 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-4 items-center shadow-lg text-xs">
        {/* Date Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100"
          />
        </div>

        {/* Employee Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Employee</label>
          <select
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100"
          >
            <option value="">All Employees</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>
                {e.fullName} ({e.employeeId})
              </option>
            ))}
          </select>
        </div>

        {/* Department Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Department</label>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Filter Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Half-day">Half-day</option>
            <option value="Absent">Absent</option>
            <option value="Leave">Leave</option>
          </select>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="font-bold text-slate-100 text-base border-b border-slate-700/60 pb-3">
          Attendance Logs ({attendance.length})
        </h2>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading company logs...</div>
        ) : attendance.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No attendance records match filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Check In</th>
                  <th className="p-3">Check Out</th>
                  <th className="p-3">Hours</th>
                  <th className="p-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {attendance.map((rec) => {
                  const emp = rec.employeeId || {};
                  return (
                    <tr key={rec._id} className="hover:bg-slate-700/20 transition">
                      <td className="p-3 font-bold text-slate-100">
                        {emp.fullName || 'Unknown'} <span className="text-[10px] text-indigo-400 font-mono">({emp.employeeId})</span>
                      </td>
                      <td className="p-3 text-slate-400">{emp.department || 'N/A'}</td>
                      <td className="p-3 font-semibold">{rec.date}</td>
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
                      <td className="p-3 font-mono font-bold">{rec.totalHours || 0} hrs</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleOpenEdit(rec)}
                          className="p-1.5 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg transition"
                          title="Override Attendance"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Attendance Record Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" /> Override Attendance Record
              </h3>
              <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Status</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                >
                  <option value="Present">Present</option>
                  <option value="Half-day">Half-day</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Check In Time</label>
                <input
                  type="datetime-local"
                  value={editFormData.checkIn}
                  onChange={(e) => setEditFormData({ ...editFormData, checkIn: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Check Out Time</label>
                <input
                  type="datetime-local"
                  value={editFormData.checkOut}
                  onChange={(e) => setEditFormData({ ...editFormData, checkOut: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Total Hours Worked</label>
                <input
                  type="number"
                  step="0.1"
                  value={editFormData.totalHours}
                  onChange={(e) => setEditFormData({ ...editFormData, totalHours: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-indigo-600/30"
                >
                  {saveLoading ? 'Saving...' : 'Save Override'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AttendanceManagement;
