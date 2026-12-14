"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

import { NotSavedMessage } from "./draft-form";

// Defined outside the component, so it runs once and not on every render.
const focusOnMount = (button: HTMLButtonElement | null) => button?.focus();

/** Delete button that asks once more before deleting. */
export function DeleteSection({ label, warning }: { label: string; warning: string }) {
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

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
                setConfirmed(false);
              }}
            >
              Keep it
            </Button>
            <Button variant="danger" onClick={() => setConfirmed(true)}>
              {label}
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" onClick={() => setConfirming(true)}>
          {label}
        </Button>
      )}
      <NotSavedMessage show={confirmed} />
    </div>
  );
}
