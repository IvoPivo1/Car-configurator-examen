import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPage } from "@/features/auth/auth-page";
import { LoginForm } from "@/features/auth/login-form";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { getSession } from "@/server/session";

// Reads the login cookie and the address on every visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeRedirectPath((await searchParams).next);
  if (await getSession()) redirect(next);

  return (
    <AuthPage title="Log in" intro="Save your cars and come back to them later." next={next}>
      <LoginForm next={next} />
    </AuthPage>
  );
}
