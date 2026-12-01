import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
});

export const errMsg = (e) => e?.response?.data?.message || "تعذّر الاتصال بالخادم، حاول مرة أخرى";
