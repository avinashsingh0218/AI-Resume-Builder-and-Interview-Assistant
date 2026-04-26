import api from './axios';

export const getAdminStats = () => api.get('/admin/stats');
export const listAllUsers = () => api.get('/admin/users');
