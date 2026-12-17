"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

/**
 * Form with a save button. The browser checks the fields, but nothing is stored yet:
 * saving cars comes with #67. Categories and options save through `AdminForm`.
 */
export function DraftForm({
  saveLabel,
  children,
  actions,
  className = "",
}: {
  saveLabel: string;
  children: ReactNode;
  /** Extra buttons next to the save button. */
  actions?: ReactNode;
  className?: string;
}) {
  const [submitted, setSubmitted] = useState(false);

  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
      onChange={() => setSubmitted(false)}
    >
      {children}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit">{saveLabel}</Button>
        {actions}
      </div>
      <NotSavedMessage show={submitted} />
    </form>
  );
}

/** Says that nothing was stored. The element is always there, so screen readers announce the text. */
export function NotSavedMessage({ show }: { show: boolean }) {
  return (
    <p role="status" className="mt-4 text-sm font-medium">
      {show && "Nothing was saved. Saving isn't connected yet."}
    </p>
  );
}
