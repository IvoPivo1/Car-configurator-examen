"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import type { SaveState } from "@/features/configurations/actions";

/** Asks for the configuration's name and saves it. Render it to open it. */
export function SaveDialog({
  title,
  saveLabel,
  defaultName,
  onSave,
  onSaved,
  onClose,
}: {
  title: string;
  saveLabel: string;
  defaultName: string;
  onSave: (name: string) => Promise<SaveState>;
  onSaved: (saved: Extract<SaveState, { status: "saved" }>) => void;
  onClose: () => void;
}) {
  const [error, setError] = useState<Extract<SaveState, { status: "error" }>>();
  const [pending, startTransition] = useTransition();

  return (
    <Dialog title={title} onClose={onClose}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const name = String(new FormData(event.currentTarget).get("name") ?? "");
          startTransition(async () => {
            const result = await onSave(name);
            if (result.status === "saved") onSaved(result);
            else setError(result);
          });
        }}
      >
        <div className="mt-6">
          <TextField
            label="Name"
            name="name"
            required
            maxLength={80}
            defaultValue={defaultName}
            autoComplete="off"
            hint="So you can find it again, for example Family car."
            error={error?.errors?.name}
          />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button type="submit" aria-disabled={pending}>
            {pending ? "Saving…" : saveLabel}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
        <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">
          {error?.message}
        </p>
      </form>
    </Dialog>
  );
}
