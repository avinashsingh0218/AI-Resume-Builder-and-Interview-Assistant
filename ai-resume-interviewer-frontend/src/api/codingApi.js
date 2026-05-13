import api from './axios';

export const getQuestions = (topic, difficulty) => {
  const params = {};
  if (topic) params.topic = topic;
  if (difficulty) params.difficulty = difficulty;
  return api.get('/coding/questions', { params });
};

export const getQuestion = (id) => api.get(`/coding/questions/${id}`);
export const getTopics = () => api.get('/coding/topics');

export const recordAttempt = (data) => api.post('/coding/attempts/', data);
export const getMyAttempts = () => api.get('/coding/attempts/me');
