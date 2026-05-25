import axios from "axios";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api", timeout: 30000 });
export const analyzeCode   = (code) => api.post("/analyze", { code });
export const getHistory    = (page = 1, limit = 10) => api.get(`/history?page=${page}&limit=${limit}`);
export const getAnalysisById = (id) => api.get(`/history/${id}`);
export const deleteAnalysis  = (id) => api.delete(`/history/${id}`);
export default api;
