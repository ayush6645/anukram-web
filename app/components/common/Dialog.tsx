import { type MouseEvent, type ReactNode, useLayoutEffect, useRef } from "react";
import "./Dialog.css";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Open as long as it is on the page. Escape and a click outside close it. */
export function Dialog({ title, onClose, children }: Readonly<DialogProps>) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close(); // gives the keyboard back to the button that opened it
  }, []);

  function closeFromOutside({ clientX, clientY, currentTarget }: MouseEvent<HTMLDialogElement>) {
    const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
    const isInside = clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
    if (!isInside) onClose();
  }

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-label={title}
      onCancel={onClose}
      onClick={(event) => event.target === event.currentTarget && closeFromOutside(event)}
    >
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
