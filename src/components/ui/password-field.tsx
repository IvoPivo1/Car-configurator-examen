"use client";

import { useState, type ComponentProps, type ReactNode } from "react";

import { controlStyles, describedBy, FieldMessages, type FieldError } from "./field";

type Props = { label: string; id: string; hint?: ReactNode } & FieldError &
  Omit<ComponentProps<"input">, "type" | "id">;

/** Password input with a button that shows the password, so typing mistakes are easy to spot. */
export function PasswordField({ label, id, hint, error, ...props }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          // Stops the browser from changing what was typed while the password is shown.
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby={describedBy(id, hint, error)}
          aria-invalid={error ? true : undefined}
          className={`${controlStyles(error)} pr-20`}
          {...props}
        />
        <button
          type="button"
          aria-controls={id}
          onClick={() => setVisible((v) => !v)}
          className="absolute top-1.5 right-1 bottom-0 my-auto h-9 rounded-md px-3 text-sm font-medium underline-offset-4 hover:underline"
        >
          {visible ? "Hide" : "Show"}
          <span className="sr-only"> password</span>
        </button>
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
