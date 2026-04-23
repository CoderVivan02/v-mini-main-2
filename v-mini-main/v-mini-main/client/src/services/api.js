import axios from "axios";
import toast from "react-hot-toast";
import {
  createPaymentFallback,
  createViolationFallback,
  deleteViolationFallback,
  exportViolationsCsvFallback,
  fetchAnalyticsFallback,
  fetchPaymentsFallback,
  fetchViolationsFallback,
  updateViolationFallback
} from "./demoStore";
import { getStoredUser } from "./session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api"
});

api.interceptors.request.use((config) => {
  const storedUser = getStoredUser();

  if (storedUser?.email) {
    config.headers["x-user-email"] = storedUser.email;
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    const warning = response.headers["x-demo-warning"];
    if (warning) {
      toast(warning, {
        id: "demo-user-warning",
        icon: "!"
      });
    }
    return response;
  },
  (error) => Promise.reject(error)
);

const shouldUseDemoFallback = (error) => !error.response;

const notifyDemoFallback = () => {
  toast("Server unavailable. Using local demo storage.", {
    id: "demo-storage-fallback",
    icon: "!"
  });
};

export const registerUser = async (payload) => {
  const response = await api.post("/register", payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await api.post("/login", payload);
  return response.data;
};

export const fetchViolations = async (params) => {
  try {
    const response = await api.get("/violations", { params });
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return fetchViolationsFallback(params);
    }
    throw error;
  }
};

export const createViolation = async (payload) => {
  try {
    const response = await api.post("/violations", payload);
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return createViolationFallback(payload);
    }
    throw error;
  }
};

export const updateViolation = async (violationId, payload) => {
  try {
    const response = await api.put(`/violations/${violationId}`, payload);
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return updateViolationFallback(violationId, payload);
    }
    throw error;
  }
};

export const deleteViolation = async (violationId) => {
  try {
    const response = await api.delete(`/violations/${violationId}`);
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return deleteViolationFallback(violationId);
    }
    throw error;
  }
};

export const createPayment = async (payload) => {
  try {
    const response = await api.post("/payments", payload);
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return createPaymentFallback(payload);
    }
    throw error;
  }
};

export const fetchPayments = async () => {
  try {
    const response = await api.get("/payments");
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return fetchPaymentsFallback();
    }
    throw error;
  }
};

export const fetchAnalytics = async () => {
  try {
    const response = await api.get("/analytics");
    return response.data;
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      return fetchAnalyticsFallback();
    }
    throw error;
  }
};

export const exportViolationsCsv = async (params) => {
  try {
    const response = await api.get("/violations/export/csv", {
      params,
      responseType: "blob"
    });

    const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "violations-report.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    if (shouldUseDemoFallback(error)) {
      notifyDemoFallback();
      await exportViolationsCsvFallback(params);
      return;
    }
    throw error;
  }
};

export default api;
