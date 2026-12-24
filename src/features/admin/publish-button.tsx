"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

import { setCarPublishedAction, type CarRef } from "./actions";

/** Shows the car to customers, or hides it again. */
export function PublishButton({ car, published }: { car: CarRef; published: boolean }) {
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <Button
        variant={published ? "secondary" : "primary"}
        aria-disabled={pending}
        onClick={() => {
          if (pending) return;
          startTransition(async () => {
            const result = await setCarPublishedAction(car, !published);
            setMessage(result.status === "error" ? result.message : undefined);
          });
        }}
      >
        {pending ? "Saving…" : published ? "Hide from customers" : "Show to customers"}
      </Button>
      <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">
        {message}
      </p>
    </>
  );
}
