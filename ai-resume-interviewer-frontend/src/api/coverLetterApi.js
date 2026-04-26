import api from './axios';

export const listResumes = () => api.get('/resume/list');
export const generateCoverLetter = (data) => api.post('/cover-letter/generate', data);
export const listCoverLetters = () => api.get('/cover-letter/list');
export const getCoverLetter = (id) => api.get(`/cover-letter/${id}`);
export const downloadCoverLetter = (id) => api.get(`/cover-letter/${id}/download`, { responseType: 'blob' });
