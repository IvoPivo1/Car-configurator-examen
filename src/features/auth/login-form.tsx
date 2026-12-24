"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { authClient, isRateLimited, isWrongLogin } from "@/lib/auth/client";
import { loginSchema } from "@/lib/auth/schemas";

import { ErrorSummary } from "./error-summary";
import { useAuthForm } from "./use-auth-form";

const ids = { email: "login-email", password: "login-password" };

export function LoginForm({ next }: { next: string }) {
  const form = useAuthForm({
    schema: loginSchema,
    fieldIds: ids,
    next,
    async send({ email, password }) {
      const { error } = await authClient.signIn.email({ email, password });
      if (!error) return;
      if (isRateLimited(error)) return "Too many attempts. Wait a minute and try again.";
      // The same message for a wrong email and a wrong password, so nobody can
      // use this form to find out who has an account.
      if (isWrongLogin(error)) return "Wrong email or password.";
      // For example the server is down, or the site is opened on an address that
      // BETTER_AUTH_URL doesn't allow (Better Auth answers 403 "Invalid origin").
      return "We couldn't log you in right now. Try again.";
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
          autoComplete="current-password"
          required
          error={form.errors.password}
        />
        <div>
          <Button type="submit" aria-disabled={form.pending} className="w-full">
            {form.pending ? "Logging in…" : "Log in"}
          </Button>
        </div>
      </form>
      <p className="mt-8 text-muted">
        New here?{" "}
        <Link
          href={next === "/" ? "/register" : `/register?next=${encodeURIComponent(next)}`}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
