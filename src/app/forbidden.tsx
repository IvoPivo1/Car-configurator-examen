import type { Metadata } from "next";

import { ErrorMessage } from "@/components/error-message";
import { ButtonLink } from "@/components/ui/button-link";

export const metadata: Metadata = {
  title: "Not allowed",
};

/** Shown with status 403 when a logged-in user opens a page they may not use, such as /admin. */
export default function Forbidden() {
  return (
    <ErrorMessage
      eyebrow="403"
      title="You don't have access to this page."
      actions={
        <>
          <ButtonLink href="/">Go to the front page</ButtonLink>
          <ButtonLink href="/account" variant="secondary">
            Your account
          </ButtonLink>
        </>
      }
    >
      <p>
        This part of ConfigAuto is only for administrators. If you should have access, ask an
        administrator to give your account the admin role.
      </p>
    </ErrorMessage>
  );
}
