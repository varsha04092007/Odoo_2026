import React, { useState, useEffect } from 'react';
import { getAllLeaves, approveLeaveRequest, rejectLeaveRequest } from '../services/leaveService';
import { getAllEmployees } from '../services/employeeService';
import { ClipboardList, CheckCircle, XCircle, Filter, CalendarDays, AlertCircle, X, MessageSquare } from 'lucide-react';

const LeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Filters
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Action Modal State
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState(''); // 'Approve' or 'Reject'
  const [adminComment, setAdminComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const [leaveData, empData] = await Promise.all([
        getAllLeaves({
          status: statusFilter,
          employeeId: employeeFilter,
          leaveType: typeFilter,
        }),
        getAllEmployees(),
      ]);
      setLeaves(leaveData);
      setEmployees(empData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [statusFilter, employeeFilter, typeFilter]);

  const handleOpenAction = (leave, type) => {
    setSelectedLeave(leave);
    setActionType(type);
    setAdminComment('');
  };

  const handleExecuteAction = async (e) => {
    e.preventDefault();
    if (!selectedLeave) return;

    try {
      setActionLoading(true);
      if (actionType === 'Approve') {
        await approveLeaveRequest(selectedLeave._id, adminComment);
        setMsg({ type: 'success', text: `Leave request approved for ${selectedLeave.employeeId?.fullName}.` });
      } else {
        await rejectLeaveRequest(selectedLeave._id, adminComment);
        setMsg({ type: 'success', text: `Leave request rejected.` });
      }
      setSelectedLeave(null);
      await fetchLeaves();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to process request.' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-amber-400" /> HR Leave Approval Portal
          </h1>
          <p className="text-xs text-slate-400 mt-1">Review, approve, or reject employee leave applications</p>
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

      {/* Filter Tabs & Selectors */}
      <div className="bg-slate-800/90 border border-slate-700/80 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-lg text-xs">
        
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-700/60 overflow-x-auto w-full sm:w-auto">
          {['Pending', 'Approved', 'Rejected', ''].map((st) => (
            <button
              key={st || 'All'}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition ${
                statusFilter === st
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st || 'All Requests'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 w-full sm:w-auto"
          >
            <option value="">All Employees</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>
                {e.fullName} ({e.employeeId})
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 w-full sm:w-auto"
          >
            <option value="">All Types</option>
            <option value="Paid">Paid</option>
            <option value="Sick">Sick</option>
            <option value="Unpaid">Unpaid</option>
          </select>
        </div>
      </div>

      {/* Leave Requests Table */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="font-bold text-slate-100 text-base border-b border-slate-700/60 pb-3">
          Leave Applications ({leaves.length})
        </h2>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading leave requests...</div>
        ) : leaves.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No leave requests found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Duration</th>
                  <th className="p-3">Days</th>
                  <th className="p-3">Employee Remarks</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Approval Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {leaves.map((l) => {
                  const emp = l.employeeId || {};
                  return (
                    <tr key={l._id} className="hover:bg-slate-700/20 transition">
                      <td className="p-3 font-bold text-slate-100">
                        {emp.fullName || 'Unknown'}{' '}
                        <span className="text-[10px] text-indigo-400 font-mono">({emp.employeeId})</span>
                      </td>
                      <td className="p-3 font-semibold text-slate-200">{l.leaveType}</td>
                      <td className="p-3 text-slate-400">
                        {new Date(l.startDate).toLocaleDateString()} - {new Date(l.endDate).toLocaleDateString()}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-100">{l.numberOfDays}d</td>
                      <td className="p-3 text-slate-400 max-w-xs truncate">{l.remarks || 'No remarks'}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            l.status === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : l.status === 'Rejected'
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        {l.status === 'Pending' ? (
                          <>
                            <button
                              onClick={() => handleOpenAction(l, 'Approve')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold transition shadow"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleOpenAction(l, 'Reject')}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[11px] font-bold transition shadow"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">
                            {l.adminComment ? `Comment: ${l.adminComment}` : 'Processed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approval / Rejection Modal with Comment */}
      {selectedLeave && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                {actionType === 'Approve' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400" />
                )}
                {actionType} Leave Request
              </h3>
              <button onClick={() => setSelectedLeave(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-2 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
              <p>
                <strong className="text-slate-100">Employee:</strong> {selectedLeave.employeeId?.fullName} (
                {selectedLeave.employeeId?.employeeId})
              </p>
              <p>
                <strong className="text-slate-100">Duration:</strong> {selectedLeave.numberOfDays} Day(s) (
                {new Date(selectedLeave.startDate).toLocaleDateString()} to{' '}
                {new Date(selectedLeave.endDate).toLocaleDateString()})
              </p>
              <p>
                <strong className="text-slate-100">Leave Type:</strong> {selectedLeave.leaveType}
              </p>
            </div>

            <form onSubmit={handleExecuteAction} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400" /> HR Admin Comment (Optional)
                </label>
                <textarea
                  rows="3"
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                  placeholder="e.g. Approved per project scheduling; enjoy your time off!"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setSelectedLeave(null)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className={`px-6 py-2.5 text-white rounded-xl font-bold transition shadow-lg ${
                    actionType === 'Approve'
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                  }`}
                >
                  {actionLoading ? 'Processing...' : `Confirm ${actionType}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default LeaveManagement;
