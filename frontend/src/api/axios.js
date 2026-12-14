import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json"
  }
});

// Attach JWT token to outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("pulseapi_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid authentication
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    const isAuthRequest =
      error.config?.url === "/auth/login" ||
      error.config?.url === "/auth/register";

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem("pulseapi_token");

      window.dispatchEvent(
        new Event("pulseapi:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;