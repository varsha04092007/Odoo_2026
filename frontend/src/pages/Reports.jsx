import React, { useState, useEffect } from 'react';
import { getAttendanceReportData, getLeaveReportData, getPayrollReportData } from '../services/reportService';
import { getAllEmployees } from '../services/employeeService';
import StatCard from '../components/StatCard';
import { BarChart3, Download, Clock, CalendarDays, DollarSign, Filter, FileSpreadsheet, Building, Users } from 'lucide-react';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('attendance');
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);

  // Report Data States
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [leaveLogs, setLeaveLogs] = useState([]);
  const [payrollLogs, setPayrollLogs] = useState([]);

  // Filters
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const empData = await getAllEmployees();
      setEmployees(empData);

      if (activeTab === 'attendance') {
        const data = await getAttendanceReportData({
          employeeId: selectedEmployee,
          department: selectedDepartment,
          startDate,
          endDate,
        });
        setAttendanceLogs(data.attendance || []);
      } else if (activeTab === 'leave') {
        const data = await getLeaveReportData();
        setLeaveLogs(data.leaves || []);
      } else if (activeTab === 'payroll') {
        const data = await getPayrollReportData();
        setPayrollLogs(data.payroll || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, selectedEmployee, selectedDepartment, startDate, endDate]);

  // CSV Export Utility Helper
  const exportToCSV = (filename, rows) => {
    if (!rows || rows.length === 0) {
      alert('No data available to export.');
      return;
    }
    const separator = ',';
    const keys = Object.keys(rows[0]);
    const csvContent =
      keys.join(separator) +
      '\n' +
      rows
        .map((row) => {
          return keys
            .map((k) => {
              let cell = row[k] === null || row[k] === undefined ? '' : row[k];
              cell = cell.toString().replace(/"/g, '""');
              if (cell.search(/("|,|\n)/) >= 0) {
                cell = `"${cell}"`;
              }
              return cell;
            })
            .join(separator);
        })
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportAttendance = () => {
    const rows = attendanceLogs.map((a) => ({
      EmployeeName: a.employeeId?.fullName || '',
      EmployeeID: a.employeeId?.employeeId || '',
      Department: a.employeeId?.department || '',
      Date: a.date,
      Status: a.status,
      CheckIn: a.checkIn ? new Date(a.checkIn).toLocaleTimeString() : '',
      CheckOut: a.checkOut ? new Date(a.checkOut).toLocaleTimeString() : '',
      HoursWorked: a.totalHours || 0,
    }));
    exportToCSV('Attendance_Report', rows);
  };

  const handleExportLeave = () => {
    const rows = leaveLogs.map((l) => ({
      EmployeeName: l.employeeId?.fullName || '',
      EmployeeID: l.employeeId?.employeeId || '',
      Department: l.employeeId?.department || '',
      LeaveType: l.leaveType,
      StartDate: new Date(l.startDate).toLocaleDateString(),
      EndDate: new Date(l.endDate).toLocaleDateString(),
      Days: l.numberOfDays,
      Status: l.status,
      Remarks: l.remarks || '',
    }));
    exportToCSV('Leave_Report', rows);
  };

  const handleExportPayroll = () => {
    const rows = payrollLogs.map((p) => ({
      EmployeeName: p.employeeId?.fullName || '',
      EmployeeID: p.employeeId?.employeeId || '',
      Department: p.employeeId?.department || '',
      PayPeriod: p.payPeriod,
      BasicSalary: p.basicSalary,
      Allowances: p.allowances,
      Deductions: p.deductions,
      NetSalary: p.netSalary,
      Status: p.status,
      PaymentDate: p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : '',
    }));
    exportToCSV('Payroll_Report', rows);
  };

  const departments = Array.from(new Set(employees.map((e) => e.department).filter(Boolean)));

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/90 border border-slate-700/80 p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl font-black text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" /> HR Executive Reports & Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">Export downloadable CSV reports across Attendance, Leaves, and Payroll</p>
        </div>

        {/* CSV Download Button */}
        <button
          onClick={
            activeTab === 'attendance'
              ? handleExportAttendance
              : activeTab === 'leave'
              ? handleExportLeave
              : handleExportPayroll
          }
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-600/30 flex items-center gap-2"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* Tabs Header */}
      <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2 overflow-x-auto">
        {[
          { id: 'attendance', label: 'Attendance Report', icon: Clock },
          { id: 'leave', label: 'Leave & Time-Off Report', icon: CalendarDays },
          { id: 'payroll', label: 'Payroll & Compensation Report', icon: DollarSign },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-slate-800/90 border border-slate-700/80 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-4 items-center shadow-lg text-xs">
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

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100"
          />
        </div>
      </div>

      {/* Report Data Display Container */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        
        {/* Attendance Report Tab */}
        {activeTab === 'attendance' && (
          <div>
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3 mb-4">
              <h2 className="font-bold text-slate-100 text-base">Attendance Log Records ({attendanceLogs.length})</h2>
              <span className="text-xs text-indigo-400 font-medium">Ready for CSV Export</span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-400 text-xs">Generating report data...</div>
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
                      <th className="p-3 text-right">Hours</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/40 text-slate-300">
                    {attendanceLogs.map((a) => (
                      <tr key={a._id} className="hover:bg-slate-700/20 transition">
                        <td className="p-3 font-bold text-slate-100">{a.employeeId?.fullName} ({a.employeeId?.employeeId})</td>
                        <td className="p-3 text-slate-400">{a.employeeId?.department}</td>
                        <td className="p-3 font-semibold">{a.date}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                            {a.status}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-emerald-400">
                          {a.checkIn ? new Date(a.checkIn).toLocaleTimeString() : '-'}
                        </td>
                        <td className="p-3 font-mono text-rose-400">
                          {a.checkOut ? new Date(a.checkOut).toLocaleTimeString() : '-'}
                        </td>
                        <td className="p-3 font-mono font-bold text-right">{a.totalHours || 0} hrs</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Leave Report Tab */}
        {activeTab === 'leave' && (
          <div>
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3 mb-4">
              <h2 className="font-bold text-slate-100 text-base">Leave Applications Report ({leaveLogs.length})</h2>
              <span className="text-xs text-indigo-400 font-medium">Ready for CSV Export</span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-400 text-xs">Generating report data...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                    <tr>
                      <th className="p-3">Employee</th>
                      <th className="p-3">Leave Type</th>
                      <th className="p-3">Duration</th>
                      <th className="p-3">Days</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/40 text-slate-300">
                    {leaveLogs.map((l) => (
                      <tr key={l._id} className="hover:bg-slate-700/20 transition">
                        <td className="p-3 font-bold text-slate-100">{l.employeeId?.fullName} ({l.employeeId?.employeeId})</td>
                        <td className="p-3 font-semibold">{l.leaveType}</td>
                        <td className="p-3 text-slate-400">
                          {new Date(l.startDate).toLocaleDateString()} - {new Date(l.endDate).toLocaleDateString()}
                        </td>
                        <td className="p-3 font-mono font-bold">{l.numberOfDays}d</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">
                            {l.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-400 truncate max-w-xs">{l.remarks || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Payroll Report Tab */}
        {activeTab === 'payroll' && (
          <div>
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3 mb-4">
              <h2 className="font-bold text-slate-100 text-base">Payroll & Compensation Report ({payrollLogs.length})</h2>
              <span className="text-xs text-indigo-400 font-medium">Ready for CSV Export</span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-400 text-xs">Generating report data...</div>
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
                      <th className="p-3 text-right">Payment Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/40 text-slate-300">
                    {payrollLogs.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-700/20 transition">
                        <td className="p-3 font-bold text-slate-100">{p.employeeId?.fullName} ({p.employeeId?.employeeId})</td>
                        <td className="p-3 font-bold text-purple-300">{p.payPeriod}</td>
                        <td className="p-3 font-mono">${(p.basicSalary || 0).toLocaleString()}</td>
                        <td className="p-3 font-mono text-emerald-400">+${(p.allowances || 0).toLocaleString()}</td>
                        <td className="p-3 font-mono text-rose-400">-${(p.deductions || 0).toLocaleString()}</td>
                        <td className="p-3 font-mono font-bold text-white text-sm">${(p.netSalary || 0).toLocaleString()}</td>
                        <td className="p-3 text-right text-slate-400">
                          {p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
};

export default Reports;
