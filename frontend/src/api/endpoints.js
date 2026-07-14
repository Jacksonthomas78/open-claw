import { apiClient } from './client';

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  me: () => apiClient.get('/auth/me'),
  verifyEmail: (token) => apiClient.post('/auth/verify-email', { token }),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (data) => apiClient.post('/auth/reset-password', data),
};

export const keysApi = {
  listProviders: () => apiClient.get('/keys/providers'),
  list: () => apiClient.get('/keys'),
  create: (data) => apiClient.post('/keys', data),
  update: (id, data) => apiClient.patch(`/keys/${id}`, data),
  remove: (id) => apiClient.delete(`/keys/${id}`),
  test: (id) => apiClient.post(`/keys/${id}/test`),
};

export const agentApi = {
  getConfig: () => apiClient.get('/agent/config'),
  updateConfig: (data) => apiClient.put('/agent/config', data),
  listModels: () => apiClient.get('/agent/models'),
  listTools: () => apiClient.get('/agent/tools'),
};

export const chatsApi = {
  list: () => apiClient.get('/chats'),
  create: (title) => apiClient.post('/chats', { title }),
  update: (id, data) => apiClient.patch(`/chats/${id}`, data),
  remove: (id) => apiClient.delete(`/chats/${id}`),
  messages: (id) => apiClient.get(`/chats/${id}/messages`),
  updateMessage: (chatId, messageId, content) =>
    apiClient.patch(`/chats/${chatId}/messages/${messageId}`, { content }),
  deleteMessage: (chatId, messageId) => apiClient.delete(`/chats/${chatId}/messages/${messageId}`),
  export: (id) => apiClient.get(`/chats/${id}/export`),
};

export const memoryApi = {
  list: (params) => apiClient.get('/memory', { params }),
  create: (data) => apiClient.post('/memory', data),
  update: (id, data) => apiClient.patch(`/memory/${id}`, data),
  remove: (id) => apiClient.delete(`/memory/${id}`),
};

export const logsApi = {
  list: () => apiClient.get('/logs'),
};
