import React, { useState, useEffect } from 'react';
import { getAllEmployees, deleteEmployeeByAdmin, updateEmployeeByAdmin } from '../services/employeeService';
import { Users, Search, Filter, Trash2, Edit3, Eye, Building, Phone, Mail, CheckCircle, AlertCircle, X, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Edit Modal State
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await getAllEmployees({ search, department: departmentFilter });
      setEmployees(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, departmentFilter]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete employee record for "${name}"? This action cannot be undone.`)) return;

    try {
      await deleteEmployeeByAdmin(id);
      setMsg({ type: 'success', text: `Employee "${name}" has been deleted.` });
      await fetchEmployees();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to delete employee.' });
    }
  };

  const handleOpenEdit = (emp) => {
    setSelectedEmployee(emp);
    setEditFormData({
      fullName: emp.fullName || '',
      phone: emp.phone || '',
      department: emp.department || '',
      designation: emp.designation || '',
      employmentType: emp.employmentType || 'Full-Time',
      reportingManager: emp.reportingManager || '',
      basicSalary: emp.salaryStructure?.basicSalary || 0,
      allowances: emp.salaryStructure?.allowances || 0,
      deductions: emp.salaryStructure?.deductions || 0,
      role: emp.userId?.role || 'Employee',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setSaveLoading(true);
      await updateEmployeeByAdmin(selectedEmployee._id, {
        fullName: editFormData.fullName,
        phone: editFormData.phone,
        department: editFormData.department,
        designation: editFormData.designation,
        employmentType: editFormData.employmentType,
        reportingManager: editFormData.reportingManager,
        role: editFormData.role,
        salaryStructure: {
          basicSalary: Number(editFormData.basicSalary),
          allowances: Number(editFormData.allowances),
          deductions: Number(editFormData.deductions),
        },
      });
      setMsg({ type: 'success', text: 'Employee details updated successfully.' });
      setSelectedEmployee(null);
      await fetchEmployees();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update employee.' });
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
            <Users className="w-6 h-6 text-indigo-400" /> Employee Directory Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">HR Admin full directory search, profile edits, and role administration</p>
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

      {/* Filter and Search Bar */}
      <div className="bg-slate-800/90 border border-slate-700/80 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-lg">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, designation..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500 w-full sm:w-auto"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee List Table */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="font-bold text-slate-100 text-base border-b border-slate-700/60 pb-3">
          Registered Staff ({employees.length})
        </h2>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading employee directory...</div>
        ) : employees.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">No employees found matching criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-300 font-semibold border-b border-slate-700/80">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">ID</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Net Salary</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40 text-slate-300">
                {employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-700/20 transition">
                    <td className="p-3 flex items-center gap-3">
                      {emp.profilePicture ? (
                        <img src={emp.profilePicture} alt={emp.fullName} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-indigo-400">
                          {emp.fullName?.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-100">{emp.fullName}</p>
                        <p className="text-[10px] text-slate-400">{emp.userId?.email}</p>
                      </div>
                    </td>
                    <td className="p-3 font-mono font-bold text-indigo-400">{emp.employeeId}</td>
                    <td className="p-3">{emp.department}</td>
                    <td className="p-3 text-slate-300">{emp.designation}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          emp.userId?.role === 'HR/Admin'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        }`}
                      >
                        {emp.userId?.role || 'Employee'}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-400">
                      ${(emp.salaryStructure?.netSalary || 0).toLocaleString()}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(emp)}
                        className="p-1.5 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg transition"
                        title="Edit Employee Details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(emp._id, emp.fullName)}
                        className="p-1.5 bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition"
                        title="Delete Employee"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* HR Edit Employee Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl p-6 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-400" /> HR Edit: {selectedEmployee.fullName} ({selectedEmployee.employeeId})
              </h3>
              <button onClick={() => setSelectedEmployee(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editFormData.fullName}
                    onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    value={editFormData.department}
                    onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Designation</label>
                  <input
                    type="text"
                    value={editFormData.designation}
                    onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Role Permission</label>
                  <select
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  >
                    <option value="Employee">Employee</option>
                    <option value="HR/Admin">HR / Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Employment Type</label>
                  <select
                    value={editFormData.employmentType}
                    onChange={(e) => setEditFormData({ ...editFormData, employmentType: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Intern">Intern</option>
                  </select>
                </div>
              </div>

              {/* Salary Structure Form Fields */}
              <div className="pt-3 border-t border-slate-700/60 space-y-2">
                <p className="font-bold text-indigo-400">Salary Structure Breakdown</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Basic Salary ($)</label>
                    <input
                      type="number"
                      value={editFormData.basicSalary}
                      onChange={(e) => setEditFormData({ ...editFormData, basicSalary: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Allowances ($)</label>
                    <input
                      type="number"
                      value={editFormData.allowances}
                      onChange={(e) => setEditFormData({ ...editFormData, allowances: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Deductions ($)</label>
                    <input
                      type="number"
                      value={editFormData.deductions}
                      onChange={(e) => setEditFormData({ ...editFormData, deductions: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setSelectedEmployee(null)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-indigo-600/30"
                >
                  {saveLoading ? 'Updating...' : 'Save Employee Details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Employees;
