import { useId, type ComponentProps, type ReactNode } from "react";

const control =
  "mt-1.5 block h-11 w-full rounded-lg border border-muted bg-background px-3 text-base text-foreground";

type Shared = { label: string; hint?: ReactNode };

/** Labelled text or number input. Fields that are not required say so in the label. */
export function TextField({ label, hint, ...props }: Shared & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {!props.required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <input
        id={id}
        type="text"
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={control}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function SelectField({ label, ...props }: { label: string } & ComponentProps<"select">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select id={id} className={control} {...props} />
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
