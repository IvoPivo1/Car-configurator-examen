"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";

import { authClient } from "@/lib/auth/client";

/**
 * Logs out: Better Auth deletes the session in the database and removes the cookie,
 * then the user goes to the front page.
 */
export function LogoutButton(props: Omit<ComponentProps<"button">, "onClick" | "type">) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      aria-disabled={pending}
      onClick={async () => {
        if (pending) return;
        setPending(true);
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
      {...props}
    >
      {pending ? "Logging out…" : "Log out"}
    </button>
  );
}
