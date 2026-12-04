import axios from "axios";
import { API_BASE_URL } from "./apiConfig.js";

const api = axios.create({ baseURL: `${API_BASE_URL}/api`, withCredentials: true });
api.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getPublicPage = async key => (await api.get(`/platform/content/${key}`)).data;
export const submitContact = async payload => (await api.post("/platform/contact", payload)).data;
export const getPlans = async () => (await api.get("/platform/plans")).data;
export const getCredits = async () => (await api.get("/platform/credits")).data;
export const checkoutPlan = async planId => (await api.post("/platform/checkout", { planId })).data;
export const getPayments = async () => (await api.get("/platform/payments")).data;
export const getAdminUsers = async params => (await api.get("/admin/users", { params })).data;
export const createAdminUser = async payload => (await api.post("/admin/users", payload)).data;
export const updateAdminUser = async (id, payload) => (await api.patch(`/admin/users/${id}`, payload)).data;
export const deleteAdminUser = async id => (await api.delete(`/admin/users/${id}`)).data;
export const exportAdminUsers = async () => (await api.get("/admin/users/export", { responseType: "blob" })).data;
export const sendAdminEmail = async payload => (await api.post("/admin/email", payload)).data;
export const getAdminPlans = async () => (await api.get("/admin/plans")).data;
export const createPlan = async payload => (await api.post("/admin/plans", payload)).data;
export const updatePlan = async (id, payload) => (await api.patch(`/admin/plans/${id}`, payload)).data;
export const disablePlan = async id => (await api.delete(`/admin/plans/${id}`)).data;
export const getAdminFeatures = async () => (await api.get("/admin/features")).data;
export const updateAdminFeature = async (key, payload) => (await api.put(`/admin/features/${key}`, payload)).data;
export const getAdminContent = async () => (await api.get("/admin/content")).data;
export const updateAdminContent = async (key, payload) => (await api.put(`/admin/content/${key}`, payload)).data;
export const getSupportTickets = async () => (await api.get("/admin/support")).data;
export const getSupportTicket = async id => (await api.get(`/admin/support/${id}`)).data;
export const updateSupportTicket = async (id, status) => (await api.patch(`/admin/support/${id}`, { status })).data;
export const replyToSupportTicket = async (id, message) => (await api.post(`/admin/support/${id}/reply`, { message })).data;
export const adjustUserCredits = async (id, payload) => (await api.post(`/admin/users/${id}/credits`, payload)).data;
