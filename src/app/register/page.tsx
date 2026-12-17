import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPage } from "@/features/auth/auth-page";
import { RegisterForm } from "@/features/auth/register-form";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { getSession } from "@/server/session";

// Reads the login cookie and the address on every visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false },
};

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const next = safeRedirectPath((await searchParams).next);
  if (await getSession()) redirect(next);

  return (
    <AuthPage
      title="Create account"
      intro="With an account you can save the cars you configure and come back to them."
    >
      <RegisterForm next={next} />
    </AuthPage>
  );
}
