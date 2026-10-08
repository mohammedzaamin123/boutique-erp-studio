import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function apiErrorMessage(err: unknown): string {
  if (!err) return "Something went wrong. Please try again.";
  if (typeof err === "string") return err;

  if (typeof err === "object") {
    const obj = err as any;

    // Axios response body
    const respData = obj.response?.data;
    if (respData) {
      if (typeof respData === "string") return respData;
      if (typeof respData.error === "string") return respData.error;
      if (respData.error && typeof respData.error === "object") {
        if (typeof respData.error.message === "string") return respData.error.message;
        try {
          return JSON.stringify(respData.error);
        } catch {}
      }
      if (typeof respData.message === "string") return respData.message;
      if (Array.isArray(respData.errors) && respData.errors.length > 0) {
        const first = respData.errors[0];
        if (typeof first === "string") return first;
        if (first && typeof first.message === "string") return first.message;
      }
    }

    // Direct error object
    if (obj.error) {
      if (typeof obj.error === "string") return obj.error;
      if (typeof obj.error.message === "string") return obj.error.message;
    }

    if (typeof obj.message === "string" && obj.message && obj.message !== "[object Object]") {
      return obj.message;
    }
  }

  return "Something went wrong. Please try again.";
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      if (!location.pathname.startsWith("/login")) {
        location.href = "/login";
      }
    }
    const message = apiErrorMessage(error);
    return Promise.reject(new Error(message));
  }
);
