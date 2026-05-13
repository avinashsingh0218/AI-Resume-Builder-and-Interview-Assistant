import api from './axios';

export const getLeaderboard = () => api.get('/leaderboard/');
export const getTopicLeaderboard = (topic) => api.get(`/leaderboard/topic/${topic}`);
