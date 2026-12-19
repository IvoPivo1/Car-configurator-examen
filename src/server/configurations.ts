import "server-only";

import { getDb } from "@/lib/db/client";
import {
  createConfiguration,
  deleteConfiguration,
  getConfiguration,
  listConfigurations,
  updateConfiguration,
  type SavedConfiguration,
  type SaveResult,
} from "@/lib/db/configurations";
import { requireUser } from "@/server/session";

/*
 * The logged-in user's saved configurations. Each function reads the user from the
 * session itself, so a page or Server Action can't pass someone else's id by mistake.
 * Visitors who are not logged in go to the login page. Call `requireUser(returnTo)`
 * first if they should come back to a particular page.
 *
 * The data is per user, so it is never cached.
 */

export type { SavedConfiguration, SaveResult };

/** The user's configurations, last changed first. */
export async function listMine(): Promise<SavedConfiguration[]> {
  const user = await requireUser();
  return listConfigurations(await getDb(), user.id);
}

/** One of the user's configurations, or `null` (also when it belongs to someone else). */
export async function getMine(id: string): Promise<SavedConfiguration | null> {
  const user = await requireUser();
  return getConfiguration(await getDb(), user.id, id);
}

/** Saves a new configuration. `input` is checked and the price is worked out here. */
export async function createMine(input: unknown): Promise<SaveResult> {
  const user = await requireUser();
  return createConfiguration(await getDb(), user.id, input);
}

/** Changes the name and options of one of the user's configurations. */
export async function updateMine(id: string, input: unknown): Promise<SaveResult> {
  const user = await requireUser();
  return updateConfiguration(await getDb(), user.id, id, input);
}

/** Deletes one of the user's configurations. False if it was not found. */
export async function deleteMine(id: string): Promise<boolean> {
  const user = await requireUser();
  return deleteConfiguration(await getDb(), user.id, id);
}
