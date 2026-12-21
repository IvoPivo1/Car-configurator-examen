"use client";

import { startTransition, useActionState, useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { MAX_FORM_PICTURES_BYTES, MAX_FORM_PICTURES_LABEL } from "@/lib/admin/images";

import type { ActionState } from "./actions";

const idle: ActionState = { status: "idle", at: 0 };

/** Bytes of all chosen files. */
const fileBytes = (formData: FormData) =>
  [...formData.values()].reduce((sum, value) => sum + (value instanceof File ? value.size : 0), 0);

/**
 * Form that saves through a Server Action. Shows the server's errors and calls
 * `onSaved` when it worked. `children` gets the error for each field.
 *
 * Render it only while its dialog is open, so every opening starts without old errors.
 */
export function AdminForm({
  action,
  onSaved,
  savedMessage,
  saveLabel,
  actions,
  className,
  children,
}: {
  action: (previous: ActionState, formData: FormData) => Promise<ActionState>;
  onSaved?: () => void;
  /** Announced after saving, for forms that stay open. */
  savedMessage?: string;
  saveLabel: string;
  /** Extra buttons next to the save button. */
  actions?: ReactNode;
  className?: string;
  children: (errors: Partial<Record<string, string>>) => ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, idle);
  const [tooBig, setTooBig] = useState(false);
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    if (state.status === "saved") onSaved?.();
  }, [state, onSaved]);

  const message = tooBig
    ? `The new pictures are too big together. Choose at most ${MAX_FORM_PICTURES_LABEL} at a time: save some, then the rest.`
    : state.status === "error"
      ? state.message
      : undefined;

  return (
    <form
      className={className}
      onChange={() => setChanged(true)}
      onSubmit={(event) => {
        // Sent by hand instead of with `action={…}`: React clears a form after an
        // action, and the admin should keep what they typed when something is wrong.
        event.preventDefault();
        if (pending) return;
        const formData = new FormData(event.currentTarget);
        // The server would refuse it without a useful answer.
        const big = fileBytes(formData) > MAX_FORM_PICTURES_BYTES;
        setTooBig(big);
        if (big) return;
        setChanged(false);
        startTransition(() => formAction(formData));
      }}
    >
      {children(state.errors ?? {})}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" aria-disabled={pending}>
          {pending ? "Saving…" : saveLabel}
        </Button>
        {actions}
      </div>
      <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">
        {message}
      </p>
      {savedMessage && (
        <p role="status" className="mt-4 text-sm font-medium empty:hidden">
          {state.status === "saved" && !changed && !pending && savedMessage}
        </p>
      )}
    </form>
  );
}
