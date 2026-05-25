import axios from "axios";

const API_BASE_URL = "https://localhost:7100";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("property_erp_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  /*
    Important:
    For normal JSON requests, use application/json.
    For FormData image upload, DO NOT set Content-Type manually.
    Browser will set multipart/form-data with boundary.
  */
  if (!(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log("API ERROR URL:", error?.config?.baseURL + error?.config?.url);
    console.log("API ERROR STATUS:", error?.response?.status);
    console.log("API ERROR DATA:", error?.response?.data);

    return Promise.reject(error);
  }
);