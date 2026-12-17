import { z } from "zod";

/*
 * Rules for the login and register forms. The browser uses them to show errors
 * straight away, and Better Auth checks the same rules on the server (see auth.ts),
 * so a request that skips the form is still checked.
 */

/** Password length. Long passphrases are fine, very long ones are not. */
export const PASSWORD_LENGTH = { min: 10, max: 128 } as const;

export const NAME_MAX_LENGTH = 80;

const nameSchema = z
  .string()
  .trim()
  .min(1, { error: "Enter your name" })
  .max(NAME_MAX_LENGTH, { error: `Use at most ${NAME_MAX_LENGTH} characters` });

const emailSchema = z
  .string()
  .trim()
  .min(1, { error: "Enter your email address" })
  .pipe(z.email({ error: "Enter an email address like name@example.com" }));

const newPasswordSchema = z
  .string()
  .min(PASSWORD_LENGTH.min, { error: `Use at least ${PASSWORD_LENGTH.min} characters` })
  .max(PASSWORD_LENGTH.max, { error: `Use at most ${PASSWORD_LENGTH.max} characters` });

/** What Better Auth's sign-up endpoint receives. Checked on the server. */
export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: newPasswordSchema,
});

/** The register form: the sign-up fields plus a repeated password. */
export const registerSchema = signUpSchema
  .extend({ confirmPassword: z.string().min(1, { error: "Repeat your password" }) })
  .refine((values) => values.password === values.confirmPassword, {
    error: "The passwords don't match",
    path: ["confirmPassword"],
  });

/**
 * The login form only checks that something was typed. Telling the user that a
 * password is too short would give away the password rules for no reason.
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Enter your password" }),
});

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

/** The first error for each field, in the order the fields are in the form. */
export function fieldErrors<Field extends string>(error: z.ZodError): FieldErrors<Field> {
  const errors: FieldErrors<Field> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as Field | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}
