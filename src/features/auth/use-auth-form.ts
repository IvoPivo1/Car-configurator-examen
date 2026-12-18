"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import type { z } from "zod";

import { fieldErrors, type FieldErrors } from "@/lib/validation/field-errors";

import type { SummaryItem } from "./error-summary";

type Options<Schema extends z.ZodType<object>> = {
  schema: Schema;
  /** Field names in the order they appear in the form, with their input ids. */
  fieldIds: Record<string, string>;
  /** Sends the checked values to Better Auth. Returns an error message, or nothing on success. */
  send: (values: z.output<Schema>) => Promise<string | undefined>;
  /** Where to go after it worked. */
  next: string;
};

/**
 * Shared behaviour of the login and register forms: check the fields with Zod,
 * send them, show what went wrong, and go to `next` when it worked.
 */
export function useAuthForm<Schema extends z.ZodType<object>>({
  schema,
  fieldIds,
  send,
  next,
}: Options<Schema>) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors<string>>({});
  const [formError, setFormError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [pending, startTransition] = useTransition();

  function validate(form: HTMLFormElement) {
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    return result.success
      ? { values: result.data, errors: {} }
      : { values: undefined, errors: fieldErrors<string>(result.error) };
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const checked = validate(event.currentTarget);
    setErrors(checked.errors);
    setFormError(undefined);

    if (!checked.values) {
      setAttempt((n) => n + 1);
      return;
    }

    const values = checked.values;
    startTransition(async () => {
      const error = await send(values);
      if (error) {
        setFormError(error);
        setAttempt((n) => n + 1);
        return;
      }
      // Load the next page with the new login cookie, and refresh the header.
      router.replace(next);
      router.refresh();
    });
  }

  /** After a failed attempt, errors update while the user fixes the fields. */
  function onChange(event: FormEvent<HTMLFormElement>) {
    if (attempt > 0 && Object.keys(errors).length > 0) {
      setErrors(validate(event.currentTarget).errors);
    }
  }

  const summary: SummaryItem[] = [
    ...(formError ? [{ message: formError }] : []),
    ...Object.entries(fieldIds).flatMap(([field, fieldId]) =>
      errors[field] ? [{ message: errors[field], fieldId }] : [],
    ),
  ];

  return { errors, summary, attempt, pending, onSubmit, onChange };
}
