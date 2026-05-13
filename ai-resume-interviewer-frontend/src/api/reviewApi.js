import api from './axios';

export const submitReview = (data) => api.post('/reviews/', data);
export const getReviews = () => api.get('/reviews/');
export const getMyReview = () => api.get('/reviews/mine');
export const getReviewStats = () => api.get('/reviews/stats');
export const deleteReview = (id) => api.delete(`/reviews/${id}`);
