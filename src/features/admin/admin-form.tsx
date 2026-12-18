"use client";

import { startTransition, useActionState, useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

import type { ActionState } from "./actions";

const idle: ActionState = { status: "idle", at: 0 };

/**
 * Form that saves through a Server Action. Shows the server's errors and calls
 * `onSaved` when it worked. `children` gets the error for each field.
 *
 * Render it only while its dialog is open, so every opening starts without old errors.
 */
export function AdminForm({
  action,
  onSaved,
  saveLabel,
  actions,
  children,
}: {
  action: (previous: ActionState, formData: FormData) => Promise<ActionState>;
  onSaved: () => void;
  saveLabel: string;
  /** Extra buttons next to the save button. */
  actions?: ReactNode;
  children: (errors: Partial<Record<string, string>>) => ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, idle);

  useEffect(() => {
    if (state.status === "saved") onSaved();
  }, [state, onSaved]);

  return (
    <form
      onSubmit={(event) => {
        // Sent by hand instead of with `action={…}`: React clears a form after an
        // action, and the admin should keep what they typed when something is wrong.
        event.preventDefault();
        if (pending) return;
        const formData = new FormData(event.currentTarget);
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
        {state.status === "error" && state.message}
      </p>
    </form>
  );
}
