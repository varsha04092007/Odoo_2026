import api from './api';

export const applyForLeave = async (leaveData) => {
  const response = await api.post('/leaves', leaveData);
  return response.data;
};

export const getMyLeaves = async () => {
  const response = await api.get('/leaves/me');
  return response.data;
};

export const cancelPendingLeave = async (id) => {
  const response = await api.delete(`/leaves/${id}`);
  return response.data;
};

export const getAllLeaves = async (params = {}) => {
  const response = await api.get('/leaves', { params });
  return response.data;
};

export const approveLeaveRequest = async (id, adminComment) => {
  const response = await api.put(`/leaves/${id}/approve`, { adminComment });
  return response.data;
};

export const rejectLeaveRequest = async (id, adminComment) => {
  const response = await api.put(`/leaves/${id}/reject`, { adminComment });
  return response.data;
};
