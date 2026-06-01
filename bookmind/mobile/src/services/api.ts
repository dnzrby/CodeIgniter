import axios, { AxiosInstance } from 'axios';
import auth from '@react-native-firebase/auth';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: BASE_URL,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
  });

  client.interceptors.request.use(async (config) => {
    const user = auth().currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response.data,
    (error) => {
      const message = error.response?.data?.error || error.message || 'Bir hata oluştu';
      return Promise.reject(new Error(message));
    }
  );

  return client;
};

export const api = createApiClient();

// Books
export const bookApi = {
  list: (params?: Record<string, string>) =>
    api.get('/books', { params }) as Promise<{ books: any[]; pagination: any }>,
  get: (id: string) => api.get(`/books/${id}`),
  create: (data: any) => api.post('/books', data),
  update: (id: string, data: any) => api.put(`/books/${id}`, data),
  delete: (id: string) => api.delete(`/books/${id}`),
  uploadCover: (id: string, formData: FormData) =>
    api.post(`/books/${id}/cover`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  regenerateAI: (id: string) => api.post(`/books/${id}/regenerate-ai`),
};

// Notes
export const noteApi = {
  list: (bookId: string) => api.get(`/books/${bookId}/notes`) as Promise<any[]>,
  create: (bookId: string, data: any) => api.post(`/books/${bookId}/notes`, data),
  update: (noteId: string, data: any) => api.put(`/notes/${noteId}`, data),
  delete: (noteId: string) => api.delete(`/notes/${noteId}`),
};

// Quotes
export const quoteApi = {
  list: (bookId: string, params?: { favorite?: boolean }) =>
    api.get(`/books/${bookId}/quotes`, { params }) as Promise<any[]>,
  create: (bookId: string, data: any) => api.post(`/books/${bookId}/quotes`, data),
  toggleFavorite: (quoteId: string) => api.put(`/quotes/${quoteId}/favorite`),
  allFavorites: () => api.get('/favorites/quotes') as Promise<any[]>,
};

// Chat
export const chatApi = {
  getSessions: (bookId: string) => api.get(`/books/${bookId}/chat/sessions`) as Promise<any[]>,
  createSession: (bookId: string, title?: string) =>
    api.post(`/books/${bookId}/chat/sessions`, { title }),
  getMessages: (sessionId: string) =>
    api.get(`/chat/sessions/${sessionId}/messages`) as Promise<any[]>,
  sendMessage: (sessionId: string, message: string) =>
    api.post(`/chat/sessions/${sessionId}/messages`, { message }),
  deleteSession: (sessionId: string) => api.delete(`/chat/sessions/${sessionId}`),
};

// Stats
export const statsApi = {
  get: () => api.get('/stats'),
  yearly: (year?: number) => api.get(`/stats/yearly/${year || ''}`),
  recommendations: () => api.get('/stats/recommendations'),
  logSession: (data: { book_id: string; pages_read: number; duration_minutes?: number }) =>
    api.post('/stats/reading-session', data),
};
