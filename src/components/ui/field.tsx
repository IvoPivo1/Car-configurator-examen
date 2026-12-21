import { useId, type ComponentProps, type ReactNode } from "react";

const controlBase =
  "mt-1.5 block h-11 w-full rounded-lg bg-background px-3 text-base text-foreground";
const control = `${controlBase} border border-muted`;

type Shared = { label: string; hint?: ReactNode };

/** Error text and outline for a field with a problem. */
export type FieldError = { error?: string };

/** The ids of the hint and error, for `aria-describedby`. Error first, so it is read first. */
export function describedBy(id: string, hint: unknown, error: unknown) {
  return [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
}

export function FieldMessages({
  id,
  hint,
  error,
}: {
  id: string;
  hint?: ReactNode;
  error?: string;
}) {
  return (
    <>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-error">
          <span className="sr-only">Error: </span>
          {error}
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </>
  );
}

/** Input looks. A field with an error gets a thicker red border instead of the grey one. */
export const controlStyles = (error?: string) =>
  error ? `${controlBase} border-2 border-error` : control;

/**
 * Labelled text or number input. Fields that are not required say so in the label.
 * Pass `id` when something else links to the field, such as an error summary.
 */
export function TextField({
  label,
  hint,
  error,
  id: givenId,
  ...props
}: Shared & FieldError & ComponentProps<"input">) {
  const generatedId = useId();
  const id = givenId ?? generatedId;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {!props.required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <input
        id={id}
        type="text"
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={controlStyles(error)}
        {...props}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}

export function SelectField({
  label,
  error,
  ...props
}: { label: string } & FieldError & ComponentProps<"select">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        aria-describedby={describedBy(id, undefined, error)}
        aria-invalid={error ? true : undefined}
        className={controlStyles(error)}
        {...props}
      />
      <FieldMessages id={id} error={error} />
    </div>
  );
}

/** One radio button or checkbox with its label and an optional explanation. */
export function ChoiceField({
  label,
  hint,
  type = "checkbox",
  ...props
}: Shared & ComponentProps<"input"> & { type?: "checkbox" | "radio" }) {
  const id = useId();
  return (
    <div className="flex gap-3">
      <input
        id={id}
        type={type}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-0.5 size-5 shrink-0 accent-brand"
        {...props}
      />
      <div>
        <label htmlFor={id} className="block text-sm font-medium">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
