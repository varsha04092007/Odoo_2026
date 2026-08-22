import React, { useState, useEffect } from 'react';
import { getDashboardAnalytics } from '../services/reportService';
import StatCard from '../components/StatCard';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  Clock,
  DollarSign,
  BarChart3,
  Building,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await getDashboardAnalytics();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading Organization Analytics...
      </div>
    );
  }

  const s = stats || {};

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-900/90 via-slate-800 to-indigo-900/80 border border-purple-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-purple-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <ShieldCheck className="w-4 h-4" /> HR / Admin Analytics Executive Portal
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-100 tracking-tight">
              Organization Overview
            </h1>
            <p className="text-xs text-slate-300 mt-1">Real-time stats across staff, attendance, leaves, and payroll</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/employees"
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
            >
              <Users className="w-4 h-4" /> Manage Directory
            </Link>
            <Link
              to="/admin/reports"
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-purple-600/30 flex items-center gap-1.5"
            >
              <BarChart3 className="w-4 h-4" /> Export Reports
            </Link>
          </div>
        </div>
      </div>

      {/* Main KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Employees"
          value={s.totalEmployees || 0}
          icon={Users}
          color="indigo"
          subtitle="Registered staff count"
        />
        <StatCard
          title="Present Today"
          value={s.presentToday || 0}
          icon={UserCheck}
          color="emerald"
          subtitle="Employees active today"
        />
        <StatCard
          title="Absent Today"
          value={s.absentToday || 0}
          icon={UserX}
          color="rose"
          subtitle="Employees not checked in"
        />
        <StatCard
          title="Employees On Leave"
          value={s.employeesOnLeave || 0}
          icon={CalendarDays}
          color="sky"
          subtitle="Approved leave status"
        />
        <StatCard
          title="Pending Leave Requests"
          value={s.pendingLeaveRequests || 0}
          icon={Clock}
          color="amber"
          subtitle="Awaiting HR approval"
        />
        <StatCard
          title="Payroll Expense Summary"
          value={`$${(s.payrollSummary || 0).toLocaleString()}`}
          icon={DollarSign}
          color="purple"
          subtitle="Total net monthly payroll"
        />
      </div>

      {/* Analytics Visuals & Breakdowns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Department Staff Distribution Card */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
            <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
              <Building className="w-5 h-5 text-indigo-400" /> Staff Distribution by Department
            </h3>
            <span className="text-xs text-slate-400 font-mono">{(s.departments || []).length} Depts</span>
          </div>

          <div className="space-y-3">
            {(!s.departments || s.departments.length === 0) ? (
              <div className="p-6 text-center text-slate-500 text-xs">No department data.</div>
            ) : (
              s.departments.map((dept, idx) => {
                const percentage = s.totalEmployees > 0 ? Math.round((dept.count / s.totalEmployees) * 100) : 0;
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">{dept.name}</span>
                      <span className="text-slate-400 font-mono">{dept.count} Staff ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700/50">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Actions & Pending HR Requests Card */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
            <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" /> HR Action Center
            </h3>
            <span className="text-xs text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              {s.pendingLeaveRequests || 0} Action Items
            </span>
          </div>

          <div className="space-y-3">
            <Link
              to="/admin/leaves"
              className="p-4 bg-slate-900/60 hover:bg-slate-900 border border-slate-700/60 rounded-2xl flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 text-xs group-hover:text-amber-400 transition">
                    Review Pending Leave Requests
                  </h4>
                  <p className="text-[11px] text-slate-400">Approve or reject employee time-off applications</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition" />
            </Link>

            <Link
              to="/admin/payroll"
              className="p-4 bg-slate-900/60 hover:bg-slate-900 border border-slate-700/60 rounded-2xl flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 text-xs group-hover:text-purple-400 transition">
                    Process & Update Payroll Records
                  </h4>
                  <p className="text-[11px] text-slate-400">Calculate net salaries, allowances, and generate payslips</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition" />
            </Link>

            <Link
              to="/admin/attendance"
              className="p-4 bg-slate-900/60 hover:bg-slate-900 border border-slate-700/60 rounded-2xl flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 text-xs group-hover:text-emerald-400 transition">
                    Monitor Daily Employee Attendance
                  </h4>
                  <p className="text-[11px] text-slate-400">Filter by date, department, or update attendance status</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
