"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import type { Selections } from "@/lib/pricing/selections";
import { createMine, deleteMine, updateMine, type SaveResult } from "@/server/configurations";

/*
 * Saving, changing and deleting the logged-in user's configurations. The functions in
 * `src/server/configurations.ts` read the user from the session and check everything
 * the browser sends, so these only turn their answers into messages for the page.
 */

export type SaveState =
  | { status: "saved"; id: string; name: string }
  | { status: "error"; message: string; errors?: { name?: string } };

export type DeleteState = { ok: true } | { ok: false; message: string };

/** What the save form sends. The car is never taken from here when changing one. */
export type SaveInput = { name: string; selections: Selections };

function toState(result: SaveResult): SaveState {
  if (result.ok) {
    const { id, name } = result.configuration;
    return { status: "saved", id, name };
  }
  switch (result.reason) {
    case "invalid":
      return result.errors.name
        ? { status: "error", message: "Check the name.", errors: { name: result.errors.name } }
        : { status: "error", message: "This configuration can't be saved. Reload the page." };
    case "not-found":
      return {
        status: "error",
        message: "This car or configuration isn't available any more.",
      };
    case "invalid-selection":
      return {
        status: "error",
        message: "Some of your choices aren't available any more. Reload the page and check them.",
      };
  }
}

/** Runs a change and answers with a message the user understands, also when the database is down. */
async function run<T>(change: () => Promise<T>, failed: T): Promise<T> {
  try {
    return await change();
  } catch (error) {
    // The login redirect is thrown too, and must reach Next.js.
    unstable_rethrow(error);
    console.error("Changing a saved configuration failed", error);
    return failed;
  }
}

const tryAgain = "We couldn't save right now. Try again in a moment.";

// The account pages list the configurations, so they show the change straight away.
const refreshAccount = () => revalidatePath("/account", "layout");

export async function saveConfigurationAction(
  modelId: string,
  input: SaveInput,
): Promise<SaveState> {
  return run(
    async () => {
      const result = await createMine({ ...input, modelId });
      if (result.ok) refreshAccount();
      return toState(result);
    },
    { status: "error", message: tryAgain },
  );
}

export async function updateConfigurationAction(id: string, input: SaveInput): Promise<SaveState> {
  return run(
    async () => {
      const result = await updateMine(id, input);
      if (result.ok) refreshAccount();
      return toState(result);
    },
    { status: "error", message: tryAgain },
  );
}

export async function deleteConfigurationAction(id: string): Promise<DeleteState> {
  return run<DeleteState>(
    async () => {
      // Already gone (for example deleted in another tab) is what the user wanted too.
      await deleteMine(id);
      refreshAccount();
      return { ok: true };
    },
    { ok: false, message: "We couldn't delete it right now. Try again in a moment." },
  );
}
