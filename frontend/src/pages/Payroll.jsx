import React, { useState, useEffect } from 'react';
import { getMyPayroll } from '../services/payrollService';
import PayslipModal from '../components/PayslipModal';
import { DollarSign, FileText, Download, ShieldCheck, Clock, CheckCircle } from 'lucide-react';

const Payroll = () => {
  const [currentStructure, setCurrentStructure] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayroll, setSelectedPayroll] = useState(null);

  const fetchPayrollData = async () => {
    try {
      setLoading(true);
      const data = await getMyPayroll();
      setCurrentStructure(data.currentSalaryStructure || null);
      setHistory(data.history || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrollData();
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-purple-400" /> My Payroll & Salary History
          </h1>
          <p className="text-xs text-slate-400 mt-1">Confidential salary statements and printable monthly payslips</p>
        </div>

        <div className="px-3.5 py-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-purple-400" /> Read-Only Confidential Access
        </div>
      </div>

      {/* Salary Overview Cards */}
      {currentStructure && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Basic Base Salary</p>
            <h3 className="text-2xl font-black text-slate-100">${(currentStructure.basicSalary || 0).toLocaleString()}</h3>
          </div>
          <div className="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">Total Allowances</p>
            <h3 className="text-2xl font-black text-emerald-400">+${(currentStructure.allowances || 0).toLocaleString()}</h3>
          </div>
          <div className="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-1">Total Deductions</p>
            <h3 className="text-2xl font-black text-rose-400">-${(currentStructure.deductions || 0).toLocaleString()}</h3>
          </div>
          <div className="bg-gradient-to-br from-indigo-900/60 to-purple-900/60 border border-indigo-500/40 p-5 rounded-2xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-1">Estimated Net Payable</p>
            <h3 className="text-2xl font-black text-white">${(currentStructure.netSalary || 0).toLocaleString()}</h3>
          </div>
        </div>
      )}

      {/* Payslip History Table */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="font-bold text-slate-100 text-base border-b border-slate-700/60 pb-3">Monthly Payslip Statements</h2>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading payroll history...</div>
        ) : history.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No payroll statements generated yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Pay Period</th>
                  <th className="p-3">Basic Salary</th>
                  <th className="p-3">Allowances</th>
                  <th className="p-3">Deductions</th>
                  <th className="p-3">Net Salary</th>
                  <th className="p-3">Payment Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {history.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-700/20 transition">
                    <td className="p-3 font-bold text-indigo-300">{p.payPeriod}</td>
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
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          p.status === 'Paid'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => setSelectedPayroll(p)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[11px] font-semibold transition shadow flex items-center gap-1.5 ml-auto"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Payslip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Payslip Modal */}
      {selectedPayroll && (
        <PayslipModal payroll={selectedPayroll} onClose={() => setSelectedPayroll(null)} />
      )}

    </div>
  );
};

export default Payroll;
