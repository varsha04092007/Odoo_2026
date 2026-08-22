import React, { useState, useEffect } from 'react';
import { getAllPayroll, createPayrollRecord, updatePayrollRecord } from '../services/payrollService';
import { getAllEmployees } from '../services/employeeService';
import PayslipModal from '../components/PayslipModal';
import { DollarSign, Plus, Edit3, FileText, CheckCircle, AlertCircle, X, Search, ShieldCheck } from 'lucide-react';

const PayrollManagement = () => {
  const [payrollList, setPayrollList] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [searchEmployee, setSearchEmployee] = useState('');
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  // Create / Edit Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [formData, setFormData] = useState({
    employeeId: '',
    payPeriod: new Date().toISOString().slice(0, 7), // YYYY-MM
    basicSalary: 0,
    allowances: 0,
    deductions: 0,
    paymentDate: new Date().toISOString().slice(0, 10),
    status: 'Paid',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [payData, empData] = await Promise.all([
        getAllPayroll(),
        getAllEmployees(),
      ]);
      setPayrollList(payData);
      setEmployees(empData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      employeeId: employees[0]?._id || '',
      payPeriod: new Date().toISOString().slice(0, 7),
      basicSalary: employees[0]?.salaryStructure?.basicSalary || 5000,
      allowances: employees[0]?.salaryStructure?.allowances || 500,
      deductions: employees[0]?.salaryStructure?.deductions || 200,
      paymentDate: new Date().toISOString().slice(0, 10),
      status: 'Paid',
    });
    setShowModal(true);
  };

  const handleEmployeeChange = (eId) => {
    const emp = employees.find((e) => e._id === eId);
    setFormData((prev) => ({
      ...prev,
      employeeId: eId,
      basicSalary: emp?.salaryStructure?.basicSalary || 5000,
      allowances: emp?.salaryStructure?.allowances || 500,
      deductions: emp?.salaryStructure?.deductions || 200,
    }));
  };

  const handleOpenEdit = (rec) => {
    setEditingId(rec._id);
    setFormData({
      employeeId: rec.employeeId?._id || rec.employeeId,
      payPeriod: rec.payPeriod,
      basicSalary: rec.basicSalary,
      allowances: rec.allowances,
      deductions: rec.deductions,
      paymentDate: rec.paymentDate ? new Date(rec.paymentDate).toISOString().slice(0, 10) : '',
      status: rec.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (!formData.employeeId || !formData.payPeriod) {
      setMsg({ type: 'error', text: 'Please select employee and pay period.' });
      return;
    }

    try {
      setSubmitLoading(true);
      if (editingId) {
        await updatePayrollRecord(editingId, formData);
        setMsg({ type: 'success', text: 'Payroll record updated successfully.' });
      } else {
        await createPayrollRecord(formData);
        setMsg({ type: 'success', text: 'New payroll statement created successfully.' });
      }
      setShowModal(false);
      await fetchData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save payroll record.' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const filteredPayroll = payrollList.filter((p) => {
    if (!searchEmployee) return true;
    const name = p.employeeId?.fullName?.toLowerCase() || '';
    const empId = p.employeeId?.employeeId?.toLowerCase() || '';
    const query = searchEmployee.toLowerCase();
    return name.includes(query) || empId.includes(query);
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-purple-400" /> HR Payroll & Salary Administration
          </h1>
          <p className="text-xs text-slate-400 mt-1">Generate monthly salary statements and manage compensation records</p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-purple-600/30 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create New Payroll Slip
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

      {/* Search Bar */}
      <div className="bg-slate-800/90 border border-slate-700/80 p-4 rounded-2xl flex items-center shadow-lg">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            value={searchEmployee}
            onChange={(e) => setSearchEmployee(e.target.value)}
            placeholder="Search payroll by employee name or ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="font-bold text-slate-100 text-base border-b border-slate-700/60 pb-3">
          Company Payroll Statements ({filteredPayroll.length})
        </h2>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading payroll statements...</div>
        ) : filteredPayroll.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No payroll statements found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Pay Period</th>
                  <th className="p-3">Basic</th>
                  <th className="p-3">Allowances</th>
                  <th className="p-3">Deductions</th>
                  <th className="p-3">Net Salary</th>
                  <th className="p-3">Payment Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {filteredPayroll.map((p) => {
                  const emp = p.employeeId || {};
                  return (
                    <tr key={p._id} className="hover:bg-slate-700/20 transition">
                      <td className="p-3 font-bold text-slate-100">
                        {emp.fullName || 'N/A'}{' '}
                        <span className="text-[10px] text-indigo-400 font-mono">({emp.employeeId})</span>
                      </td>
                      <td className="p-3 font-bold text-purple-300">{p.payPeriod}</td>
                      <td className="p-3 font-mono">${(p.basicSalary || 0).toLocaleString()}</td>
                      <td className="p-3 font-mono text-emerald-400">+${(p.allowances || 0).toLocaleString()}</td>
                      <td className="p-3 font-mono text-rose-400">-${(p.deductions || 0).toLocaleString()}</td>
                      <td className="p-3 font-mono font-bold text-slate-100 text-sm">
                        ${(p.netSalary || 0).toLocaleString()}
                      </td>
                      <td className="p-3 text-slate-400">
                        {p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.status === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => setSelectedPayslip(p)}
                          className="p-1.5 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg transition"
                          title="View Payslip Modal"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 bg-purple-600/20 text-purple-400 hover:bg-purple-600 hover:text-white rounded-lg transition"
                          title="Edit Payroll Entry"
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

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-400" />
                {editingId ? 'Edit Payroll Statement' : 'Generate New Monthly Payroll'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Select Employee *</label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => handleEmployeeChange(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                >
                  {employees.map((e) => (
                    <option key={e._id} value={e._id}>
                      {e.fullName} ({e.employeeId}) - {e.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Pay Period (YYYY-MM) *</label>
                  <input
                    type="month"
                    value={formData.payPeriod}
                    onChange={(e) => setFormData({ ...formData, payPeriod: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={formData.paymentDate}
                    onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Basic ($)</label>
                  <input
                    type="number"
                    value={formData.basicSalary}
                    onChange={(e) => setFormData({ ...formData, basicSalary: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Allowances ($)</label>
                  <input
                    type="number"
                    value={formData.allowances}
                    onChange={(e) => setFormData({ ...formData, allowances: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Deductions ($)</label>
                  <input
                    type="number"
                    value={formData.deductions}
                    onChange={(e) => setFormData({ ...formData, deductions: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
              </div>

              {/* Calculated Net Salary Banner */}
              <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-300 flex items-center justify-between font-bold text-sm">
                <span>Calculated Net Payable:</span>
                <span className="font-mono text-base text-white">
                  ${(Number(formData.basicSalary) + Number(formData.allowances) - Number(formData.deductions)).toLocaleString()}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Payment Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitLoading}
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition shadow-lg shadow-purple-600/30"
                >
                  {submitLoading ? 'Saving...' : 'Save Statement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Payslip Modal */}
      {selectedPayslip && (
        <PayslipModal payroll={selectedPayslip} onClose={() => setSelectedPayslip(null)} />
      )}

    </div>
  );
};

export default PayrollManagement;
