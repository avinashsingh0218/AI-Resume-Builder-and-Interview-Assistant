import api from './axios';

export const startInterview = (data) => api.post('/interview/start', data);
export const submitAnswer = (data) => api.post('/interview/answer', data);
export const listSessions = () => api.get('/interview/sessions');
export const getSession = (id) => api.get(`/interview/sessions/${id}`);

export const textToSpeech = (text, voice = 'alloy') => 
    api.post('/interview/tts', { text, voice }, { responseType: 'blob' });

export const speechToText = (audioFile) => {
    const formData = new FormData();
    formData.append('file', audioFile);
    return api.post('/interview/stt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};
