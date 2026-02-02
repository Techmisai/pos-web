import axios from "axios";
import { useAuthStore } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    const user = useAuthStore.getState().user;
    const ui = useUIStore.getState();

    if (!config.silent) {
      ui.showLoading();
    }

    if (user) {
      config.headers["x-user-id"] = user.id;
    }

    return config;
  },
  (error) => {
    useUIStore.getState().hideLoading();
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    const ui = useUIStore.getState();

    if (!response.config.silent) {
      ui.hideLoading();
    }

    if (
      response.config.method &&
      ["post", "patch", "delete"].includes(
        response.config.method
      )
    ) {
      if (response.data?.message) {
        ui.notifySuccess(response.data.message);
      }
    }

    return response;
  },
  (error) => {
    const ui = useUIStore.getState();

    if (!error.config?.silent) {
      ui.hideLoading();
    }

    if (!error.response) {
      ui.notifyError(
        "Service error, Check the running service."
      );
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    if (status === 401) {
      ui.notifyError(
        "Session expired. Please login again."
      );
      useAuthStore.getState().clearUser?.();
    }
    else if (status === 403) {
      ui.notifyError(
        "You don’t have permission for this action."
      );
    }
    else {
      ui.notifyError(
        data?.message || "Something went wrong"
      );
    }

    return Promise.reject(error);
  }
);