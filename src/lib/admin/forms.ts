import { z } from "zod";

import { AA_TEXT, contrastRatio, HEX_COLOUR } from "@/lib/color/contrast";
import { selectionTypeSchema, slugSchema, viewSchema } from "@/lib/validation/catalog";

/*
 * Turns the admin forms (FormData, so everything is text) into checked values.
 * The Server Actions use these, so input is checked on the server even if the
 * browser checks are skipped.
 */

/** A ticked checkbox sends "on"; an unticked one sends nothing. */
const checkbox = z.preprocess((value) => value === "on", z.boolean());

const position = z.coerce.number().int().min(1).max(1000);

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Use at most ${max} characters` });

const name = (max: number) => text(max).min(1, { error: "Enter a name" });

/** Empty means "not filled in". */
const optionalText = (max: number) => text(max).transform((value) => value || undefined);

/** Whole kroner. An empty field is an error, not 0. */
const price = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce
    .number({ error: "Enter a price in whole kroner" })
    .int({ error: "Enter a price in whole kroner" })
    .min(0, { error: "The price can't be negative" })
    .max(100_000_000, { error: "The price is too high" }),
);

/** The last part of a web address. Same rule as `slugSchema`, with a message for the form. */
const slug = text(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  error: "Use small letters, numbers and dashes, like fjord-gt",
});

const colour = z
  .string()
  .trim()
  .toUpperCase()
  .regex(HEX_COLOUR, { error: "Use # and six characters, for example #2F5D50" });

export const categoryFormSchema = z.object({
  name: name(60),
  selection: selectionTypeSchema,
  required: checkbox,
  view: viewSchema,
  position,
});

export const optionFormSchema = z.object({
  name: name(80),
  detail: text(120).default(""),
  price,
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

const objectIdHex = z.string().regex(/^[0-9a-f]{24}$/i);

/** The prices changed in the option list, by option id. */
export const pricesFormSchema = z.record(objectIdHex, price);

/** Which categories to copy, and from which car ("brand/model"). */
export const copyFormSchema = z.object({
  car: z
    .string()
    .transform((value) => value.split("/"))
    .pipe(z.tuple([slugSchema, slugSchema]))
    .transform(([brand, model]) => ({ brand, model })),
  categoryIds: z.array(objectIdHex),
});

/** The car details form. The pictures are files, so the action checks those itself. */
export const carFormSchema = z.object({
  name: name(60),
  brand: z.string({ error: "Choose a brand" }).min(1, { error: "Choose a brand" }),
  tagline: text(120).default(""),
  slug,
  basePrice: price,
  range: optionalText(40),
  acceleration: optionalText(40),
  power: optionalText(40),
  seats: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce
      .number({ error: "Enter a number from 1 to 9" })
      .int({ error: "Enter a number from 1 to 9" })
      .min(1, { error: "Enter a number from 1 to 9" })
      .max(9, { error: "Enter a number from 1 to 9" })
      .optional(),
  ),
  /** May be empty for a car without a picture yet: see `pictureErrors`. */
  mainAlt: text(200),
  published: checkbox,
});

/** Brand colours that customers read text on, and what the form calls them. */
const contrastPairs = [
  ["onPrimary", "primary", "Text on buttons", AA_TEXT],
  ["onAccent", "accent", "Text on the picture background", AA_TEXT],
] as const;

/** Buttons use the brand colour on the white page, so it must stand out (WCAG non-text contrast). */
const PAGE = "#FFFFFF";
const AA_UI = 3;

/** The brand form. The logo is a file, so the action checks it itself. */
export const brandFormSchema = z
  .object({
    name: name(60),
    slug,
    description: text(300).default(""),
    primary: colour,
    onPrimary: colour,
    accent: colour,
    onAccent: colour,
    published: checkbox,
  })
  .superRefine((brand, ctx) => {
    const fail = (field: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [field], message });
    // A colour that isn't a hex code is already reported by its own field.
    const ok = (hex: string) => HEX_COLOUR.test(hex);

    for (const [fg, bg, label, needed] of contrastPairs) {
      if (!ok(brand[fg]) || !ok(brand[bg])) continue;
      const ratio = contrastRatio(brand[fg], brand[bg]);
      if (ratio < needed) {
        fail(
          fg,
          `${label} has contrast ${ratio.toFixed(1)}:1 and needs at least ${needed}:1. Choose a lighter or darker colour.`,
        );
      }
    }
    if (ok(brand.primary)) {
      const ratio = contrastRatio(brand.primary, PAGE);
      if (ratio < AA_UI) {
        fail(
          "primary",
          `The button colour has contrast ${ratio.toFixed(1)}:1 with the white page and needs at least ${AA_UI}:1. Choose a darker colour.`,
        );
      }
    }
  });

/** The text fields as a plain object. Files are left out: the actions check those themselves. */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}
