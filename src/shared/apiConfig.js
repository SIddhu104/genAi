const configuredApiUrl = (import.meta.env.VITE_API_URL || "https://gen-ai-backend-nu.vercel.app")
  .replace(/\/+$/, "");

export const API_BASE_URL = configuredApiUrl;
