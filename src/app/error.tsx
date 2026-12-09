"use client";

import { useEffect } from "react";

import { ErrorMessage } from "@/components/error-message";
import { ButtonLink } from "@/components/ui/button-link";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <>
      <title>Something went wrong · ConfigAuto</title>
      <ErrorMessage
        eyebrow="Error"
        title="Something went wrong."
        actions={
          <>
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-medium text-on-brand transition hover:opacity-90"
            >
              Try again
            </button>
            <ButtonLink href="/" variant="secondary">
              Go to the front page
            </ButtonLink>
          </>
        }
      >
        <p>This page could not be loaded right now. Your saved configurations are safe.</p>
        {digest && <p className="mt-3 font-mono text-sm">Error code: {digest}</p>}
      </ErrorMessage>
    </>
  );
}
