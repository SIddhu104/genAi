const defaultApiUrl = import.meta.env.DEV
  ? "http://localhost:5000"
  : "https://gen-ai-backend-nu.vercel.app";

const configuredApiUrl = (import.meta.env.VITE_API_URL || defaultApiUrl)
  .replace(/\/+$/, "");

export const API_BASE_URL = configuredApiUrl;
