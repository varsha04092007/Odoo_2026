import React from 'react';
import { X, Printer, Download, CheckCircle, FileText, Building, User, DollarSign } from 'lucide-react';

const PayslipModal = ({ payroll, onClose }) => {
  if (!payroll) return null;

  const handlePrint = () => {
    window.print();
  };

  const emp = payroll.employeeId || {};
  const basic = payroll.basicSalary || 0;
  const allow = payroll.allowances || 0;
  const deduct = payroll.deductions || 0;
  const net = payroll.netSalary || basic + allow - deduct;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl my-8 print:border-none print:shadow-none print:bg-white print:text-slate-900">
        
        {/* Header (Hidden in Print) */}
        <div className="p-5 border-b border-slate-700/80 flex items-center justify-between bg-slate-800/60 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-slate-100 text-lg">Official Payslip Statement</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition shadow-md"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Payslip Body */}
        <div className="p-6 sm:p-8 space-y-6 print:p-0">
          
          {/* Company Branding */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-700/80 pb-6 print:border-slate-300">
            <div className="flex items-center gap-3 mb-4 sm:mb-0">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg print:bg-slate-900">
                E
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-100 tracking-wide print:text-slate-900">
                  EmpPulse Inc.
                </h2>
                <p className="text-xs text-slate-400 print:text-slate-600">Enterprise HR & Payroll Management</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-block px-3 py-1 bg-emerald-500/10 text-emerald-400 font-semibold text-xs rounded-full border border-emerald-500/20 mb-1 print:border-emerald-700 print:text-emerald-700">
                STATUS: {payroll.status || 'PAID'}
              </span>
              <p className="text-xs font-medium text-slate-300 print:text-slate-700">
                Pay Period: <span className="font-bold text-indigo-400 print:text-indigo-700">{payroll.payPeriod}</span>
              </p>
            </div>
          </div>

          {/* Employee & Payment Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-800/50 p-5 rounded-2xl border border-slate-700/60 print:bg-slate-100 print:border-slate-300">
            <div>
              <p className="text-xs text-slate-400 print:text-slate-500 font-semibold uppercase">Employee Details</p>
              <p className="text-sm font-bold text-slate-100 print:text-slate-900 mt-1">{emp.fullName || 'N/A'}</p>
              <p className="text-xs text-slate-300 print:text-slate-700">Employee ID: {emp.employeeId || 'N/A'}</p>
              <p className="text-xs text-slate-300 print:text-slate-700">Department: {emp.department || 'General'}</p>
              <p className="text-xs text-slate-300 print:text-slate-700">Designation: {emp.designation || 'Team Member'}</p>
            </div>

            <div>
              <p className="text-xs text-slate-400 print:text-slate-500 font-semibold uppercase">Payment Summary</p>
              <p className="text-xs text-slate-300 print:text-slate-700 mt-1">
                Payment Date: {payroll.paymentDate ? new Date(payroll.paymentDate).toLocaleDateString() : 'N/A'}
              </p>
              <p className="text-xs text-slate-300 print:text-slate-700">Payment Mode: Direct Bank Transfer</p>
              <p className="text-xs text-slate-300 print:text-slate-700">Currency: USD ($)</p>
            </div>
          </div>

          {/* Detailed Earnings and Deductions Table */}
          <div className="border border-slate-700/80 rounded-2xl overflow-hidden print:border-slate-300">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800 text-slate-300 font-semibold print:bg-slate-200 print:text-slate-800">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Earnings ($)</th>
                  <th className="p-3 text-right">Deductions ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60 text-slate-200 print:divide-slate-300 print:text-slate-800">
                <tr>
                  <td className="p-3 font-medium">Basic Salary</td>
                  <td className="p-3 text-right font-mono">${basic.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="p-3 text-right font-mono">-</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Allowances & Bonuses</td>
                  <td className="p-3 text-right font-mono">${allow.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="p-3 text-right font-mono">-</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Taxes & Mandatory Deductions</td>
                  <td className="p-3 text-right font-mono">-</td>
                  <td className="p-3 text-right font-mono text-rose-400 print:text-rose-700">
                    ${deduct.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Net Salary Calculation Banner */}
          <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/60 border border-indigo-500/40 p-5 rounded-2xl flex items-center justify-between print:bg-indigo-50 print:border-indigo-300">
            <div>
              <p className="text-xs uppercase font-bold text-indigo-300 print:text-indigo-800">Total Net Salary Payable</p>
              <p className="text-[10px] text-slate-400 print:text-slate-600">Calculated as: Basic + Allowances - Deductions</p>
            </div>
            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-black text-white print:text-indigo-900 tracking-tight">
                ${net.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Footer Note */}
          <div className="pt-4 text-center border-t border-slate-800 print:border-slate-300 text-[10px] text-slate-500 print:text-slate-600">
            This is a computer-generated document and requires no physical signature. Confidential statement for internal employee record.
          </div>
        </div>

      </div>
    </div>
  );
};

export default PayslipModal;
