"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Modal dialog. Render it to open it and remove it to close it.
 * The native element keeps focus inside, closes on Escape and gives focus back to the button.
 */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect, so the cleanup can close the dialog before React removes it.
  // That is what gives focus back to the button that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // A file picker inside the dialog also sends a cancel event.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-background p-6 text-foreground backdrop:bg-black/50 sm:p-8"
    >
      <h2 id={titleId} className="text-2xl font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
