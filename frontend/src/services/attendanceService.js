import api from './api';

export const checkIn = async () => {
  const response = await api.post('/attendance/check-in');
  return response.data;
};

export const checkOut = async () => {
  const response = await api.post('/attendance/check-out');
  return response.data;
};

export const getMyAttendance = async () => {
  const response = await api.get('/attendance/me');
  return response.data;
};

export const getAllAttendance = async (params = {}) => {
  const response = await api.get('/attendance', { params });
  return response.data;
};

export const updateAttendanceRecord = async (id, data) => {
  const response = await api.put(`/attendance/${id}`, data);
  return response.data;
};
