import axios from 'axios';
import { API_BASE_URL } from '../../../shared/apiConfig.js';
const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const registerfunc = async ({ username, email, password }) => (await api.post('/api/auth/register', { username, email, password })).data;
export const resendVerificationEmailfunc = async (email) => (await api.post('/api/auth/resend-verification', { email })).data;
export const requestPasswordResetfunc = async (email) => (await api.post('/api/auth/password/forgot', { email })).data;
export const resetPasswordfunc = async (token, password) => (await api.post('/api/auth/password/reset', { token, password })).data;
export const verifyEmailfunc = async (token) => (await api.post('/api/auth/verify-email', { token })).data;
export const loginfunc = async ({ identifier, email, password }) => (await api.post('/api/auth/login', { identifier: identifier || email, password })).data;
export const logoutfunc = async () => (await api.post('/api/auth/logout')).data;
export const getMefunc = async () => (await api.get('/api/auth/get-me')).data;
export const getProfilefunc = async () => (await api.get('/api/auth/profile')).data;
export const saveResumeProfilefunc = async (resume) => {
  const formData = new FormData();
  formData.append("resume", resume);
  return (await api.put('/api/auth/profile/resume', formData)).data;
};

export const deleteMyAccountfunc = async () => (await api.delete("/api/auth/account")).data;
