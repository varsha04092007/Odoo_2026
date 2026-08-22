import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyProfile, updateMyProfile, updateEmployeeByAdmin } from '../services/employeeService';
import { User, Phone, MapPin, Building, Briefcase, Calendar, Shield, DollarSign, FileText, CheckCircle, AlertCircle, Edit3, Image } from 'lucide-react';

const Profile = ({ employeeIdParam }) => {
  const { user, employee: currentAuthEmp, isAdmin, updateUserEmployeeState } = useAuth();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('personal');

  // Form State
  const [formFields, setFormFields] = useState({
    phone: '',
    address: '',
    profilePicture: '',
    fullName: '',
    department: '',
    designation: '',
    employmentType: '',
    reportingManager: '',
    basicSalary: 0,
    allowances: 0,
    deductions: 0,
  });

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await getMyProfile();
      setProfileData(data);
      populateForm(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const populateForm = (data) => {
    if (!data) return;
    setFormFields({
      phone: data.phone || '',
      address: data.address || '',
      profilePicture: data.profilePicture || '',
      fullName: data.fullName || '',
      department: data.department || '',
      designation: data.designation || '',
      employmentType: data.employmentType || 'Full-Time',
      reportingManager: data.reportingManager || '',
      basicSalary: data.salaryStructure?.basicSalary || 0,
      allowances: data.salaryStructure?.allowances || 0,
      deductions: data.salaryStructure?.deductions || 0,
    });
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    setFormFields({ ...formFields, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    try {
      setSaveLoading(true);
      if (isAdmin) {
        // HR Admin can update everything
        const res = await updateEmployeeByAdmin(profileData._id, {
          phone: formFields.phone,
          address: formFields.address,
          profilePicture: formFields.profilePicture,
          fullName: formFields.fullName,
          department: formFields.department,
          designation: formFields.designation,
          employmentType: formFields.employmentType,
          reportingManager: formFields.reportingManager,
          salaryStructure: {
            basicSalary: Number(formFields.basicSalary),
            allowances: Number(formFields.allowances),
            deductions: Number(formFields.deductions),
          },
        });
        setMsg({ type: 'success', text: res.message || 'Employee profile updated successfully by HR.' });
        setProfileData(res.employee);
      } else {
        // Employee can edit ONLY phone, address, profilePicture
        const res = await updateMyProfile({
          phone: formFields.phone,
          address: formFields.address,
          profilePicture: formFields.profilePicture,
        });
        setMsg({ type: 'success', text: res.message || 'Your contact details have been updated.' });
        setProfileData(res.employee);
        updateUserEmployeeState(res.employee);
      }
      setIsEditing(false);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save changes.' });
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading Profile Information...
      </div>
    );
  }

  const emp = profileData || {};

  return (
    <div className="space-y-6">
      
      {/* Header Profile Card */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {emp.profilePicture ? (
            <img
              src={emp.profilePicture}
              alt={emp.fullName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-indigo-500/40 shadow-xl"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-indigo-600/20 border-2 border-indigo-500/40 flex items-center justify-center text-indigo-400 font-extrabold text-4xl shadow-xl">
              {emp.fullName ? emp.fullName.charAt(0) : 'E'}
            </div>
          )}

          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">{emp.fullName}</h1>
                <p className="text-xs text-indigo-400 font-medium mt-0.5">{emp.designation} • {emp.department}</p>
              </div>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30"
                >
                  <Edit3 className="w-4 h-4" /> Edit Profile
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-4 text-xs text-slate-300">
              <span className="bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-700/60 font-mono text-indigo-300">
                ID: {emp.employeeId}
              </span>
              <span className="bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-700/60 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" /> {emp.phone || 'No phone set'}
              </span>
              <span className="bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-700/60 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" /> {emp.address || 'No address set'}
              </span>
            </div>
          </div>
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

      {/* Tabs Header */}
      <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2 overflow-x-auto">
        {[
          { id: 'personal', label: 'Personal Details', icon: User },
          { id: 'job', label: 'Job Details', icon: Briefcase },
          { id: 'salary', label: 'Salary Structure', icon: DollarSign },
          { id: 'documents', label: 'Documents', icon: FileText },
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

      {/* Edit Form / View Layout */}
      {isEditing ? (
        <form onSubmit={handleSave} className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
            <h3 className="font-bold text-slate-100 text-base">Edit Employee Profile Details</h3>
            <span className="text-xs text-indigo-400 font-medium">
              {isAdmin ? 'HR Admin Override Access (Full Access)' : 'Employee Self-Edit (Restricted Access)'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formFields.phone}
                onChange={handleChange}
                placeholder="+1 555-0199"
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Profile Picture URL */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Profile Image URL</label>
              <input
                type="url"
                name="profilePicture"
                value={formFields.profilePicture}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Home Address</label>
            <textarea
              name="address"
              rows="2"
              value={formFields.address}
              onChange={handleChange}
              placeholder="123 Main St, City, Country"
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            ></textarea>
          </div>

          {/* HR Only Editable Fields */}
          {isAdmin && (
            <div className="pt-4 border-t border-slate-700/60 space-y-4">
              <p className="text-xs font-bold text-purple-400 uppercase tracking-wider">HR Manager Override Fields</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formFields.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    name="department"
                    value={formFields.department}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Designation</label>
                  <input
                    type="text"
                    name="designation"
                    value={formFields.designation}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Employment Type</label>
                  <select
                    name="employmentType"
                    value={formFields.employmentType}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Intern">Intern</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Basic Salary ($)</label>
                  <input
                    type="number"
                    name="basicSalary"
                    value={formFields.basicSalary}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Allowances ($)</label>
                  <input
                    type="number"
                    name="allowances"
                    value={formFields.allowances}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Deductions ($)</label>
                  <input
                    type="number"
                    name="deductions"
                    value={formFields.deductions}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveLoading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30 flex items-center gap-2"
            >
              {saveLoading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-xl">
          
          {activeTab === 'personal' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <DetailItem label="Employee ID" value={emp.employeeId} />
              <DetailItem label="Full Name" value={emp.fullName} />
              <DetailItem label="Email Address" value={emp.userId?.email || 'N/A'} />
              <DetailItem label="Phone Number" value={emp.phone || 'Not specified'} />
              <DetailItem label="Date of Birth" value={emp.dateOfBirth ? new Date(emp.dateOfBirth).toLocaleDateString() : 'N/A'} />
              <DetailItem label="Gender" value={emp.gender || 'Unspecified'} />
              <DetailItem label="Home Address" value={emp.address || 'Not specified'} fullWidth />
            </div>
          )}

          {activeTab === 'job' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <DetailItem label="Department" value={emp.department} />
              <DetailItem label="Designation" value={emp.designation} />
              <DetailItem label="Joining Date" value={new Date(emp.joiningDate).toLocaleDateString()} />
              <DetailItem label="Employment Type" value={emp.employmentType} />
              <DetailItem label="Reporting Manager" value={emp.reportingManager || 'HR Manager'} />
            </div>
          )}

          {activeTab === 'salary' && (
            <div className="space-y-6">
              {!isAdmin && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>Salary structure is confidential and read-only for employees.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <SalaryBox title="Basic Salary" amount={emp.salaryStructure?.basicSalary || 0} />
                <SalaryBox title="Allowances" amount={emp.salaryStructure?.allowances || 0} />
                <SalaryBox title="Deductions" amount={emp.salaryStructure?.deductions || 0} isDeduction />
                <SalaryBox title="Net Calculated Salary" amount={emp.salaryStructure?.netSalary || 0} isNet />
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-400">Official uploaded documents on record:</p>
              {(!emp.documents || emp.documents.length === 0) ? (
                <div className="p-8 text-center bg-slate-900/50 rounded-2xl border border-slate-700/60 text-slate-500">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                  No documents uploaded yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {emp.documents.map((doc, idx) => (
                    <div key={idx} className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-indigo-400" />
                        <div>
                          <p className="font-semibold text-slate-200">{doc.name}</p>
                          <p className="text-[10px] text-slate-400">Uploaded on {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <a href={doc.url} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
                        View
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};

const DetailItem = ({ label, value, fullWidth }) => (
  <div className={`space-y-1 ${fullWidth ? 'sm:col-span-2' : ''}`}>
    <p className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">{label}</p>
    <p className="font-medium text-slate-100 text-sm">{value || 'N/A'}</p>
  </div>
);

const SalaryBox = ({ title, amount, isDeduction, isNet }) => (
  <div
    className={`p-4 rounded-2xl border ${
      isNet
        ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
        : isDeduction
        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        : 'bg-slate-900/60 border-slate-700/60 text-slate-200'
    }`}
  >
    <p className="text-[10px] font-bold uppercase tracking-wider mb-1">{title}</p>
    <p className="text-xl font-extrabold">${(amount || 0).toLocaleString()}</p>
  </div>
);

export default Profile;
