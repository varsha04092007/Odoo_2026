import api from './api';

export const getMyPayroll = async () => {
  const response = await api.get('/payroll/me');
  return response.data;
};

export const getAllPayroll = async (params = {}) => {
  const response = await api.get('/payroll', { params });
  return response.data;
};

export const getPayrollById = async (id) => {
  const response = await api.get(`/payroll/${id}`);
  return response.data;
};

export const createPayrollRecord = async (payrollData) => {
  const response = await api.post('/payroll', payrollData);
  return response.data;
};

export const updatePayrollRecord = async (id, payrollData) => {
  const response = await api.put(`/payroll/${id}`, payrollData);
  return response.data;
};
