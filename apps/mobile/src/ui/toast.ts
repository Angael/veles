type Toast = {
  action?: { label: string; onPress: () => void };
  id: number;
  text: string;
  tone: 'error' | 'success';
};

let toast: Toast | null = null;
let lastId = 0;
const listeners = new Set<() => void>();

function set(next: Toast | null) {
  toast = next;
  for (const listener of listeners) listener();
}

export const toastStore = {
  dismiss(id: number) {
    if (toast?.id === id) set(null);
  },
  get: () => toast,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function showToast(text: string, action?: Toast['action']) {
  lastId += 1;
  set({ action, id: lastId, text, tone: 'success' });
}

/** Shows what failed, and the server's own message when there is one. */
export function showError(title: string, error?: unknown) {
  lastId += 1;
  const detail = error instanceof Error ? error.message : '';
  set({ id: lastId, text: detail ? `${title}. ${detail}` : title, tone: 'error' });
}
