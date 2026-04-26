import api from './axios';

export const generateResume = (data) => api.post('/resume/generate', data);
export const listResumes = () => api.get('/resume/list');
export const getResume = (id) => api.get(`/resume/${id}`);
export const deleteResume = (id) => api.delete(`/resume/${id}`);
export const downloadResume = (id, template) => api.get(`/resume/${id}/download`, {
    params: { template },
    responseType: 'blob'
});
