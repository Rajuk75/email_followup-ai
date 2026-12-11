import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const toastConfig = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "colored",
  style: {
    width: "280px",
    fontSize: "13px",
    minHeight: "44px",
    padding: "8px 12px",
  },
};

const recentToasts = new Map();

function shouldSuppressToast(message, type) {
  if (!message || (typeof message === "string" && !message.trim())) return true;
  const key = `${type}:${String(message).trim().toLowerCase()}`;
  const now = Date.now();

  if (recentToasts.has(key) && now - recentToasts.get(key) < 2000) {
    return true;
  }
  recentToasts.set(key, now);

  if (recentToasts.size > 100) {
    for (const [k, time] of recentToasts.entries()) {
      if (now - time > 5000) recentToasts.delete(k);
    }
  }
  return false;
}

export const showNotification = (message, type = "info") => {
  if (shouldSuppressToast(message, type)) return;
  toast(message, { ...toastConfig, type });
};

export const showSuccess = (message) => {
  if (shouldSuppressToast(message, "success")) return;
  toast.success(message, toastConfig);
};

export const showError = (message) => {
  if (shouldSuppressToast(message, "error")) return;
  toast.error(message, toastConfig);
};

export const showWarning = (message) => {
  if (shouldSuppressToast(message, "warning")) return;
  toast.warning(message, toastConfig);
};

export const showWarn = showWarning;

export const showInfo = (message) => {
  if (shouldSuppressToast(message, "info")) return;
  toast.info(message, toastConfig);
};

export default {
  showNotification,
  showSuccess,
  showError,
  showWarning,
  showWarn,
  showInfo,
};
