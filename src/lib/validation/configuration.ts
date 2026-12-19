import { ObjectId } from "mongodb";
import { z } from "zod";

import type { Selections } from "@/lib/pricing/selections";

import type { Selection } from "./catalog";

/*
 * What the browser may send when it saves a configuration. The user id comes from the
 * session and the price is worked out on the server, so neither is accepted here:
 * strict objects refuse every field that is not listed.
 */

/** A MongoDB id as 24 hex characters, the way the pages see ids. */
export const OBJECT_ID_HEX = /^[0-9a-f]{24}$/i;

export const objectIdHexSchema = z.string().regex(OBJECT_ID_HEX, { error: "Unknown id" });

/** True if `id` can be a MongoDB id. Other ids are treated as not found. */
export function isObjectIdHex(id: unknown): id is string {
  return typeof id === "string" && OBJECT_ID_HEX.test(id);
}

const MAX_CATEGORIES = 50;
const MAX_OPTIONS = 100;

export const configurationNameSchema = z
  .string({ error: "Give the configuration a name." })
  .trim()
  .min(1, { error: "Give the configuration a name." })
  .max(80, { error: "Use at most 80 characters." });

/** The chosen option ids per category id, the same shape the configurator uses. */
export const selectionsInputSchema = z
  .record(objectIdHexSchema, z.array(objectIdHexSchema).max(MAX_OPTIONS))
  .refine((selections) => Object.keys(selections).length <= MAX_CATEGORIES, {
    error: "Too many categories",
  });

/** Saving a new configuration. */
export const configurationInputSchema = z.strictObject({
  name: configurationNameSchema,
  modelId: objectIdHexSchema,
  selections: selectionsInputSchema,
});

/** Changing a saved configuration. The car can't be changed. */
export const configurationUpdateSchema = configurationInputSchema.omit({ modelId: true });

export type ConfigurationInput = z.infer<typeof configurationInputSchema>;
export type ConfigurationUpdate = z.infer<typeof configurationUpdateSchema>;

/** Stored selections (ObjectIds) as the configurator uses them (hex strings). */
export function toSelections(stored: Selection[]): Selections {
  return Object.fromEntries(
    stored.map((s) => [s.categoryId.toHexString(), s.optionIds.map((id) => id.toHexString())]),
  );
}

/** Configurator selections as they are stored. The ids must already be checked. */
export function toStoredSelections(selections: Selections): Selection[] {
  return Object.entries(selections).map(([categoryId, optionIds]) => ({
    categoryId: new ObjectId(categoryId),
    optionIds: optionIds.map((id) => new ObjectId(id)),
  }));
}
