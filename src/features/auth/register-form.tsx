"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { authClient, isInvalidInput, isRateLimited } from "@/lib/auth/client";
import { NAME_MAX_LENGTH, PASSWORD_LENGTH, registerSchema } from "@/lib/auth/schemas";

import { ErrorSummary } from "./error-summary";
import { useAuthForm } from "./use-auth-form";

const ids = {
  name: "register-name",
  email: "register-email",
  password: "register-password",
  confirmPassword: "register-confirm-password",
};

export function RegisterForm({ next }: { next: string }) {
  const form = useAuthForm({
    schema: registerSchema,
    fieldIds: ids,
    next,
    async send({ name, email, password }) {
      const { error } = await authClient.signUp.email({ name, email, password });
      if (!error) return;
      if (isRateLimited(error)) return "Too many attempts. Wait a minute and try again.";
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
        return "We couldn't create an account with this email. If you already have one, log in instead.";
      }
      // The server checks the same rules as the form, so this is rare.
      if (isInvalidInput(error) && error.message) return error.message;
      return "We couldn't create your account right now. Try again.";
    },
  });

  return (
    <>
      <ErrorSummary items={form.summary} attempt={form.attempt} />
      <form
        // Never in the address bar, also when the form is sent before the page's script has loaded.
        method="post"
        noValidate
        onSubmit={form.onSubmit}
        onChange={form.onChange}
        className="grid gap-6"
      >
        <TextField
          id={ids.name}
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={NAME_MAX_LENGTH}
          required
          error={form.errors.name}
        />
        <TextField
          id={ids.email}
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          required
          error={form.errors.email}
        />
        <PasswordField
          id={ids.password}
          name="password"
          label="Password"
          autoComplete="new-password"
          minLength={PASSWORD_LENGTH.min}
          maxLength={PASSWORD_LENGTH.max}
          hint={`At least ${PASSWORD_LENGTH.min} characters. A short sentence is easy to remember.`}
          required
          error={form.errors.password}
        />
        <PasswordField
          id={ids.confirmPassword}
          name="confirmPassword"
          label="Repeat password"
          autoComplete="new-password"
          required
          error={form.errors.confirmPassword}
        />
        <div>
          <Button type="submit" aria-disabled={form.pending} className="w-full">
            {form.pending ? "Creating account…" : "Create account"}
          </Button>
        </div>
      </form>
      <p className="mt-8 text-muted">
        Already have an account?{" "}
        <Link
          href={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </>
  );
}
