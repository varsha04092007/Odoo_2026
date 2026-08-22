import api from './api';

export const getMyProfile = async () => {
  const response = await api.get('/employees/me');
  return response.data;
};

export const updateMyProfile = async (data) => {
  const response = await api.put('/employees/me', data);
  return response.data;
};

export const getAllEmployees = async (params = {}) => {
  const response = await api.get('/employees', { params });
  return response.data;
};

export const getEmployeeById = async (id) => {
  const response = await api.get(`/employees/${id}`);
  return response.data;
};

export const updateEmployeeByAdmin = async (id, data) => {
  const response = await api.put(`/employees/${id}`, data);
  return response.data;
};

export const deleteEmployeeByAdmin = async (id) => {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
};
