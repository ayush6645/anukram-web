import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";
import { hideToast, toastStore } from "./toast";
import "./Toasts.css";

/** The place where toast() shows its message. */
export function Toasts() {
  const message = useSyncExternalStore(toastStore.listen, toastStore.read);

  function undo() {
    hideToast();
    message?.undo?.();
  }

  return (
    <div className="toasts" role="status">
      {message && (
        <div key={message.id}>
          <Icon name="tick" />
          <span>{message.text}</span>
          {message.undo && <button onClick={undo}>Undo</button>}
        </div>
      )}
    </div>
  );
}
