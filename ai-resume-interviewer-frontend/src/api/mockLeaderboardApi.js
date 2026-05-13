import api from './axios';

export const getMockLeaderboard = (mockType) => {
  const params = {};
  if (mockType && mockType !== 'All') params.mock_type = mockType;
  return api.get('/mock-leaderboard/', { params });
};

export const getMyMockAttempts = () => api.get('/mock-leaderboard/my-attempts');

export const downloadLeaderboardCSV = (mockType) => {
  const params = {};
  if (mockType && mockType !== 'All') params.mock_type = mockType;
  return api.get('/mock-leaderboard/download/csv', {
    params,
    responseType: 'blob',
  });
};

export const downloadLeaderboardPDF = (mockType) => {
  const params = {};
  if (mockType && mockType !== 'All') params.mock_type = mockType;
  return api.get('/mock-leaderboard/download/pdf', {
    params,
    responseType: 'blob',
  });
};
