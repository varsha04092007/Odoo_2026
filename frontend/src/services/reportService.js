import api from './api';

export const getDashboardAnalytics = async () => {
  const response = await api.get('/reports/dashboard');
  return response.data;
};

export const getAttendanceReportData = async (params = {}) => {
  const response = await api.get('/reports/attendance', { params });
  return response.data;
};

export const getLeaveReportData = async () => {
  const response = await api.get('/reports/leave');
  return response.data;
};

export const getPayrollReportData = async () => {
  const response = await api.get('/reports/payroll');
  return response.data;
};
