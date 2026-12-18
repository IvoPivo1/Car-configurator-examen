import { z } from "zod";

import { HEX_COLOUR } from "@/lib/color/contrast";
import { selectionTypeSchema, viewSchema } from "@/lib/validation/catalog";

/*
 * Turns the admin forms (FormData, so everything is text) into checked values.
 * The Server Actions use these, so input is checked on the server even if the
 * browser checks are skipped.
 */

/** A ticked checkbox sends "on"; an unticked one sends nothing. */
const checkbox = z.preprocess((value) => value === "on", z.boolean());

const position = z.coerce.number().int().min(1).max(1000);

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Enter a name" })
    .max(60, { error: "Use at most 60 characters" }),
  selection: selectionTypeSchema,
  required: checkbox,
  view: viewSchema,
  position,
});

export const optionFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Enter a name" })
    .max(80, { error: "Use at most 80 characters" }),
  detail: z.string().trim().max(120, { error: "Use at most 120 characters" }).default(""),
  price: z.coerce
    .number({ error: "Enter a price in whole kroner" })
    .int({ error: "Enter a price in whole kroner" })
    .min(0, { error: "The price can't be negative" })
    .max(100_000_000, { error: "The price is too high" }),
  colour: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase() || undefined)
    .pipe(
      z
        .string()
        .regex(HEX_COLOUR, { error: "Use # and six characters, for example #2F5D50" })
        .optional(),
    ),
  isDefault: checkbox,
  position,
});

/** The text fields as a plain object. Files are left out: the actions check those themselves. */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}
