"use client";

import { useEffect, useRef } from "react";

export type SummaryItem = { message: string; fieldId?: string };

/**
 * List of everything that stopped the form from being sent, shown above the form.
 * It gets focus each time the user submits with problems, so screen readers read it,
 * and each item links to its field.
 */
export function ErrorSummary({ items, attempt }: { items: SummaryItem[]; attempt: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (attempt > 0) ref.current?.focus();
  }, [attempt]);

  if (items.length === 0) return null;

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={-1}
      aria-labelledby="error-summary-title"
      // White background: the red text on --error-soft is just under 4.5:1 contrast.
      className="mb-8 rounded-xl border-2 border-error bg-background p-5"
    >
      <h2 id="error-summary-title" className="font-semibold">
        There is a problem
      </h2>
      <ul className="mt-2 grid gap-1">
        {items.map((item) => (
          <li key={item.message}>
            {item.fieldId ? (
              <a
                href={`#${item.fieldId}`}
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById(item.fieldId!)?.focus();
                }}
                className="font-medium text-error underline underline-offset-4"
              >
                {item.message}
              </a>
            ) : (
              <span className="font-medium text-error">{item.message}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
