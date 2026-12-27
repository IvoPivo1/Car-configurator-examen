"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import type { ActionState } from "./actions";

// Defined outside the component, so it runs once and not on every render.
const focusOnMount = (button: HTMLButtonElement | null) => button?.focus();

/** Delete button that asks once more before deleting. */
export function DeleteSection({
  label,
  warning,
  onDelete,
  onDeleted,
}: {
  label: string;
  warning: string;
  /** Deletes on the server. */
  onDelete: () => Promise<ActionState>;
  /** Not needed when `onDelete` sends the admin to another page. */
  onDeleted?: () => void;
}) {
  // `undefined` until the button is pressed the first time.
  const [confirming, setConfirming] = useState<boolean>();
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();

  function remove() {
    if (pending) return;
    startTransition(async () => {
      const result = await onDelete();
      if (result.status === "saved") onDeleted?.();
      else setMessage(result.message);
    });
  }

  return (
    <div className="mt-8 border-t border-line pt-6">
      {confirming ? (
        <div role="group" aria-label={label}>
          <p className="text-sm">{warning}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              // Focus moves here because the button that was pressed is gone.
              ref={focusOnMount}
              onClick={() => {
                setConfirming(false);
                setMessage(undefined);
              }}
            >
              Keep it
            </Button>
            <Button variant="danger" aria-disabled={pending} onClick={remove}>
              {pending ? "Deleting…" : label}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="danger"
          // Back here after "Keep it", because that button is gone.
          ref={confirming === false ? focusOnMount : undefined}
          onClick={() => setConfirming(true)}
        >
          {label}
        </Button>
      )}
      <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">
        {message}
      </p>
    </div>
  );
}
