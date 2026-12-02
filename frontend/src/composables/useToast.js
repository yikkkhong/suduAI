import { ref } from 'vue';

const toasts = ref([]);
let nextId = 1;

/**
 * Push a toast notification onto the stack with optional auto-dismissal.
 */
function addToast({ message, type = 'success', duration = 3500 }) {
  const id = nextId++;
  toasts.value.push({ id, message, type, duration });

  if (duration > 0) {
    setTimeout(() => {
      dismissToast(id);
    }, duration);
  }

  return id;
}

/**
 * Dismiss a toast notification by ID.
 */
function dismissToast(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

export function useToast() {
  return {
    toasts,
    addToast,
    dismissToast,
    success: (message, duration = 3500) => addToast({ message, type: 'success', duration }),
    error: (message, duration = 4500) => addToast({ message, type: 'error', duration }),
    info: (message, duration = 3500) => addToast({ message, type: 'info', duration }),
  };
}
