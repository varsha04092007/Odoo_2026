import React, { useState, useEffect } from 'react';
import { getMyLeaves, applyForLeave, cancelPendingLeave } from '../services/leaveService';
import StatCard from '../components/StatCard';
import { CalendarDays, Plus, CheckCircle, AlertCircle, X, Clock, AlertTriangle } from 'lucide-react';

const Leave = () => {
  const [leaveBalance, setLeaveBalance] = useState({ paid: 0, sick: 0, unpaid: 0 });
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  // Apply Modal State
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    leaveType: 'Paid',
    startDate: '',
    endDate: '',
    remarks: '',
  });

  const fetchLeaveData = async () => {
    try {
      setLoading(true);
      const data = await getMyLeaves();
      setLeaveBalance(data.leaveBalance || { paid: 0, sick: 0, unpaid: 0 });
      setLeaves(data.leaves || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Calculate estimated days
  let calculatedDays = 0;
  if (formData.startDate && formData.endDate) {
    const s = new Date(formData.startDate);
    const e = new Date(formData.endDate);
    if (e >= s) {
      calculatedDays = Math.ceil((e - s) / (1000 * 3600 * 24)) + 1;
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (!formData.startDate || !formData.endDate) {
      setMsg({ type: 'error', text: 'Please select both start and end dates.' });
      return;
    }

    try {
      setSubmitLoading(true);
      const res = await applyForLeave(formData);
      setMsg({ type: 'success', text: res.message || 'Leave application submitted successfully!' });
      setShowApplyModal(false);
      setFormData({ leaveType: 'Paid', startDate: '', endDate: '', remarks: '' });
      await fetchLeaveData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to submit leave request.' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this pending leave request?')) return;

    try {
      await cancelPendingLeave(id);
      setMsg({ type: 'success', text: 'Leave request cancelled.' });
      await fetchLeaveData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to cancel leave.' });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-amber-400" /> Leave & Time-Off Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">Apply for time-off, track request status, and manage leave balance</p>
        </div>

        <button
          onClick={() => setShowApplyModal(true)}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Apply for Leave
        </button>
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

      {/* Leave Balance Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Paid Leave Balance" value={`${leaveBalance.paid || 0} Days`} icon={CalendarDays} color="emerald" />
        <StatCard title="Sick Leave Balance" value={`${leaveBalance.sick || 0} Days`} icon={CalendarDays} color="amber" />
        <StatCard title="Unpaid Leave Balance" value={`${leaveBalance.unpaid || 0} Days`} icon={CalendarDays} color="rose" />
      </div>

      {/* Leave History Table */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="font-bold text-slate-100 text-base border-b border-slate-700/60 pb-3">My Leave Applications</h2>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading leave requests...</div>
        ) : leaves.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No leave requests submitted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Type</th>
                  <th className="p-3">Start Date</th>
                  <th className="p-3">End Date</th>
                  <th className="p-3">Days</th>
                  <th className="p-3">Remarks</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {leaves.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-700/20 transition">
                    <td className="p-3 font-semibold text-slate-200">{l.leaveType}</td>
                    <td className="p-3 text-slate-300">{new Date(l.startDate).toLocaleDateString()}</td>
                    <td className="p-3 text-slate-300">{new Date(l.endDate).toLocaleDateString()}</td>
                    <td className="p-3 font-mono font-bold">{l.numberOfDays}d</td>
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
                    <td className="p-3 text-right">
                      {l.status === 'Pending' ? (
                        <button
                          onClick={() => handleCancel(l._id)}
                          className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-[11px] font-medium border border-rose-500/20 transition"
                        >
                          Cancel Request
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-indigo-400" /> Submit Leave Application
              </h3>
              <button onClick={() => setShowApplyModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Leave Type */}
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Leave Type *</label>
                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                >
                  <option value="Paid">Paid Leave ({leaveBalance.paid || 0} days left)</option>
                  <option value="Sick">Sick Leave ({leaveBalance.sick || 0} days left)</option>
                  <option value="Unpaid">Unpaid Leave</option>
                </select>
              </div>

              {/* Start & End Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">End Date *</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
              </div>

              {/* Calculated Days Preview */}
              {calculatedDays > 0 && (
                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-300 flex items-center justify-between font-semibold">
                  <span>Total Calculated Duration:</span>
                  <span className="font-mono text-sm">{calculatedDays} Day(s)</span>
                </div>
              )}

              {/* Remarks */}
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Remarks / Reason</label>
                <textarea
                  name="remarks"
                  rows="3"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Provide reason for time off request..."
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-indigo-600/30"
                >
                  {submitLoading ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Leave;
