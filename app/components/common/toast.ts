/** A small message after an action, sometimes with a way back. */
interface Message {
  id: number;
  text: string;
  undo?: () => void;
}

const SHOWN_FOR = 6000;

let message: Message | null = null;
let timer = 0;
const listeners = new Set<() => void>();

function show(next: Message | null) {
  message = next;
  listeners.forEach((listener) => listener());
}

export const hideToast = () => show(null);

export function toast(text: string, undo?: () => void) {
  clearTimeout(timer);
  timer = window.setTimeout(hideToast, SHOWN_FOR);
  show({ id: timer, text, undo });
}

/** For React: what is shown now, and when it changes. */
export const toastStore = {
  read: () => message,
  listen(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
};
