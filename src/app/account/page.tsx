import type { Metadata } from "next";

import { buttonStyles } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { LogoutButton } from "@/features/auth/logout-button";
import { requireUser } from "@/server/session";

// Reads the login cookie on every visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
};

export default async function AccountPage() {
  const user = await requireUser("/account");

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 md:py-16">
      <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Your account</h1>

      <dl className="mt-10 grid max-w-md gap-4">
        <div>
          <dt className="text-sm text-muted">Name</dt>
          <dd className="font-medium">{user.name}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Email</dt>
          <dd className="font-medium break-all">{user.email}</dd>
        </div>
      </dl>

      <section aria-labelledby="saved-title" className="mt-12 rounded-2xl bg-stage p-8">
        <h2 id="saved-title" className="text-xl font-semibold tracking-[-0.02em]">
          Saved configurations
        </h2>
        <p className="mt-2 text-muted">
          The cars you save from the configurator&apos;s summary. Open one to change or delete it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/account/configurations">See saved configurations</ButtonLink>
          <ButtonLink href="/#cars" variant="secondary">
            Configure a car
          </ButtonLink>
        </div>
      </section>

      <LogoutButton className={`${buttonStyles.secondary} mt-12`} />
    </div>
  );
}
