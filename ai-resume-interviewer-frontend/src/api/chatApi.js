import api from './axios';

/**
 * Send a message to the chatbot API.
 * @param {string} message - User's message
 * @param {Array} conversationHistory - Previous messages for context
 * @returns {Promise} - API response with reply and suggestions
 */
export const sendChatMessage = (message, conversationHistory = []) =>
  api.post('/api/chat/', {
    message,
    conversation_history: conversationHistory,
  });

/**
 * Upload a PDF to the chat for RAG-based context.
 */
export const uploadPdfForChat = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/chat/pdf/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
