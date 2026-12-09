import type { Metadata } from "next";

import { ErrorMessage } from "@/components/error-message";
import { ButtonLink } from "@/components/ui/button-link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <ErrorMessage
      eyebrow="404"
      title="We couldn't find that page."
      actions={<ButtonLink href="/">Go to the front page</ButtonLink>}
    >
      <p>The link may be old, or the page may have moved. Check the address or start again.</p>
    </ErrorMessage>
  );
}
