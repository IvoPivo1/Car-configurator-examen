"use client";

import { useId, useState } from "react";

import { describedBy, FieldMessages } from "@/components/ui/field";
import { HEX_COLOUR } from "@/lib/color/contrast";

const HINT = "Shown as a round sample next to the option, for example #2F5D50.";

/** Colour code as text, with a colour picker that fills it in. */
export function ColourField({
  label = "Colour code",
  hint = HINT,
  name,
  required = false,
  defaultValue = "",
  error,
}: {
  label?: string;
  hint?: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  error?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <div className="mt-1.5 flex gap-3">
        <input
          type="color"
          aria-label={`Pick ${label.toLowerCase()}`}
          value={HEX_COLOUR.test(value) ? value : "#ffffff"}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-muted bg-background p-1"
        />
        <input
          id={id}
          name={name}
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          required={required}
          pattern="#[0-9A-Fa-f]{6}"
          title="# and six characters (0-9 or A-F), for example #2F5D50"
          aria-describedby={describedBy(id, hint, error)}
          aria-invalid={error ? true : undefined}
          className={`block h-11 w-full min-w-0 rounded-lg border bg-background px-3 text-base ${error ? "border-2 border-error" : "border-muted"}`}
        />
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
