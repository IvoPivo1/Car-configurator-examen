import { ObjectId } from "mongodb";
import { z } from "zod";

import { AA_TEXT, contrastRatio, HEX_COLOUR } from "@/lib/color/contrast";

// ---------- Shared pieces ----------

export const objectIdSchema = z.custom<ObjectId>((value) => value instanceof ObjectId, {
  error: "Expected a MongoDB ObjectId",
});

export const slugSchema = z
  .string()
  .min(1)
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Use lowercase letters, numbers and dashes" });

export const hexColourSchema = z
  .string()
  .regex(HEX_COLOUR, { error: "Use a 6-digit hex colour, for example #2F5D50" });

/** Whole NOK, no øre. */
export const priceSchema = z.int().min(0).max(100_000_000);

const orderSchema = z.int().min(0);

/** A path under /public (starting with "/") or an https URL (uploaded images). */
const imageSrcSchema = z
  .string()
  .min(1)
  .refine((src) => src.startsWith("/") || src.startsWith("https://"), {
    error: 'Image src must start with "/" or "https://"',
  });

export const imageSchema = z.object({
  src: imageSrcSchema,
  /** Empty string = decorative image. */
  alt: z.string().max(200),
});

// ---------- Brand ----------

export const themeSchema = z
  .object({
    /** Buttons and active states. */
    primary: hexColourSchema,
    /** Text on `primary`. */
    onPrimary: hexColourSchema,
    accent: hexColourSchema,
    /** Text on `accent`. */
    onAccent: hexColourSchema,
    background: hexColourSchema,
    /** Body text on `background`. */
    text: hexColourSchema,
  })
  .superRefine((theme, ctx) => {
    const pairs = [
      ["onPrimary", "primary"],
      ["onAccent", "accent"],
      ["text", "background"],
    ] as const;
    for (const [fg, bg] of pairs) {
      // A bad hex value is already reported by the field itself.
      if (!HEX_COLOUR.test(theme[fg]) || !HEX_COLOUR.test(theme[bg])) continue;
      const ratio = contrastRatio(theme[fg], theme[bg]);
      if (ratio < AA_TEXT) {
        ctx.addIssue({
          code: "custom",
          path: [fg],
          message: `${fg} on ${bg} has contrast ${ratio.toFixed(2)}:1, needs at least ${AA_TEXT}:1`,
        });
      }
    }
  });

export const brandInputSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(300).default(""),
  logo: imageSchema.extend({ alt: z.string().trim().min(1).max(200) }),
  theme: themeSchema,
  published: z.boolean().default(false),
});

export const brandSchema = brandInputSchema.extend({
  _id: objectIdSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

// ---------- Model, option categories and options ----------

export const optionInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  /** Short line under the name, e.g. "Metallic" or "21-inch, black". */
  detail: z.string().trim().max(120).default(""),
  price: priceSchema,
  /** Swatch colour shown in the option list (paint, interior). */
  colour: hexColourSchema.optional(),
  /** Swatch or thumbnail image. */
  image: imageSchema.optional(),
  /** Image layer drawn on top of the car picture when chosen. */
  layer: imageSrcSchema.optional(),
  isDefault: z.boolean().default(false),
  order: orderSchema,
});

export const selectionTypeSchema = z.enum(["single", "multiple"]);
export const viewSchema = z.enum(["exterior", "interior", "none"]);

function checkCategory(
  category: {
    selection: "single" | "multiple";
    required: boolean;
    options: { name: string; isDefault: boolean }[];
  },
  ctx: z.RefinementCtx,
) {
  const defaults = category.options.filter((o) => o.isDefault).length;

  // An empty category is allowed while the admin is still adding options. Customers
  // only see categories that have options.
  const hasOptions = category.options.length > 0;

  if (category.selection === "single" && category.required && hasOptions && defaults !== 1) {
    ctx.addIssue({
      code: "custom",
      path: ["options"],
      message: `A required single-choice category needs exactly one default option (found ${defaults})`,
    });
  }
  if (category.selection === "single" && !category.required && defaults > 1) {
    ctx.addIssue({
      code: "custom",
      path: ["options"],
      message: "A single-choice category can have at most one default option",
    });
  }

  const seen = new Set<string>();
  category.options.forEach((option, i) => {
    const key = option.name.toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["options", i, "name"],
        message: `Option name "${option.name}" is used twice in this category`,
      });
    }
    seen.add(key);
  });
}

function checkUniqueCategoryNames(categories: { name: string }[], ctx: z.RefinementCtx) {
  const seen = new Set<string>();
  categories.forEach((category, i) => {
    const key = category.name.toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["optionCategories", i, "name"],
        message: `Category name "${category.name}" is used twice`,
      });
    }
    seen.add(key);
  });
}

const categoryBase = z.object({
  name: z.string().trim().min(1).max(60),
  selection: selectionTypeSchema,
  required: z.boolean(),
  order: orderSchema,
  view: viewSchema.default("none"),
});

export const optionCategoryInputSchema = categoryBase
  .extend({ options: z.array(optionInputSchema) })
  .superRefine(checkCategory);

const specsSchema = z.object({
  bodyType: z.string().trim().max(40).optional(),
  range: z.string().trim().max(40).optional(),
  acceleration: z.string().trim().max(40).optional(),
  power: z.string().trim().max(40).optional(),
  seats: z.int().min(1).max(9).optional(),
});

const modelImagesSchema = z.object({
  main: imageSchema.extend({ alt: z.string().trim().min(1).max(200) }),
  exterior: imageSrcSchema,
  interior: imageSrcSchema,
});

const modelBase = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1).max(60),
  tagline: z.string().trim().max(120).default(""),
  basePrice: priceSchema,
  specs: specsSchema.default({}),
  images: modelImagesSchema,
  published: z.boolean().default(false),
});

/** A model as written by hand (seed data, admin form): no ids, no brand link yet. */
export const modelInputSchema = modelBase
  .extend({ optionCategories: z.array(optionCategoryInputSchema) })
  .superRefine((model, ctx) => checkUniqueCategoryNames(model.optionCategories, ctx));

export const optionSchema = optionInputSchema.extend({ _id: objectIdSchema });

export const optionCategorySchema = categoryBase
  .extend({ _id: objectIdSchema, options: z.array(optionSchema) })
  .superRefine(checkCategory);

/** A model as stored in the `models` collection. */
export const modelSchema = modelBase
  .extend({
    _id: objectIdSchema,
    brandId: objectIdSchema,
    optionCategories: z.array(optionCategorySchema),
    createdAt: z.date(),
    updatedAt: z.date(),
  })
  .superRefine((model, ctx) => checkUniqueCategoryNames(model.optionCategories, ctx));

// ---------- Saved configurations ----------

export const selectionSchema = z.object({
  categoryId: objectIdSchema,
  optionIds: z.array(objectIdSchema),
});

export const configurationSchema = z.object({
  _id: objectIdSchema,
  /** Better Auth user id (a string). */
  userId: z.string().min(1),
  modelId: objectIdSchema,
  name: z.string().trim().min(1).max(80),
  selections: z.array(selectionSchema),
  /** Price at save time, whole NOK. */
  totalPrice: priceSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

// ---------- Types ----------

export type Theme = z.infer<typeof themeSchema>;
export type BrandInput = z.input<typeof brandInputSchema>;
export type Brand = z.infer<typeof brandSchema>;
export type OptionInput = z.input<typeof optionInputSchema>;
export type Option = z.infer<typeof optionSchema>;
export type OptionCategoryInput = z.input<typeof optionCategoryInputSchema>;
export type OptionCategory = z.infer<typeof optionCategorySchema>;
export type ModelInput = z.input<typeof modelInputSchema>;
export type Model = z.infer<typeof modelSchema>;
export type Selection = z.infer<typeof selectionSchema>;
export type Configuration = z.infer<typeof configurationSchema>;
