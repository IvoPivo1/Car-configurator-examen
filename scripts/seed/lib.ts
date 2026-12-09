import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { ObjectId } from "mongodb";
import { z } from "zod";

import {
  brandInputSchema,
  modelInputSchema,
  modelSchema,
  type Model,
} from "../../src/lib/validation/catalog";

export const seedFileSchema = z
  .object({
    brand: brandInputSchema,
    models: z.array(modelInputSchema).min(1),
  })
  .superRefine((file, ctx) => {
    const seen = new Set<string>();
    file.models.forEach((model, i) => {
      if (seen.has(model.slug)) {
        ctx.addIssue({
          code: "custom",
          path: ["models", i, "slug"],
          message: `Model slug "${model.slug}" is used twice`,
        });
      }
      seen.add(model.slug);
    });
  });

export type SeedFile = z.infer<typeof seedFileSchema>;
type ModelData = SeedFile["models"][number];

/** Reads and validates every `*.json` file in `dir`. Throws with all problems listed. */
export function loadSeedFiles(dir: string): SeedFile[] {
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  if (files.length === 0) throw new Error(`No seed files found in ${dir}`);

  const problems: string[] = [];
  const result: SeedFile[] = [];
  const slugs = new Set<string>();

  for (const file of files) {
    const parsed = seedFileSchema.safeParse(JSON.parse(readFileSync(path.join(dir, file), "utf8")));
    if (!parsed.success) {
      problems.push(`${file}:\n${z.prettifyError(parsed.error)}`);
      continue;
    }
    if (slugs.has(parsed.data.brand.slug)) {
      problems.push(`${file}: brand slug "${parsed.data.brand.slug}" is used in another file`);
    }
    slugs.add(parsed.data.brand.slug);
    result.push(parsed.data);
  }

  if (problems.length) throw new Error(`Seed data is invalid:\n\n${problems.join("\n\n")}`);
  return result;
}

/** Every local image path (starting with "/") used in a seed file. */
export function imagePaths(file: SeedFile): string[] {
  const paths = [file.brand.logo.src];
  for (const model of file.models) {
    paths.push(model.images.main.src, model.images.exterior, model.images.interior);
    for (const category of model.optionCategories) {
      for (const option of category.options) {
        if (option.image) paths.push(option.image.src);
        if (option.layer) paths.push(option.layer);
      }
    }
  }
  return [...new Set(paths.filter((p) => p.startsWith("/")))];
}

/** Image paths that do not exist under `publicDir`. */
export function missingImages(file: SeedFile, publicDir: string): string[] {
  return imagePaths(file).filter((p) => !existsSync(path.join(publicDir, p)));
}

const byName = <T extends { name: string }>(items: T[] | undefined) =>
  new Map((items ?? []).map((item) => [item.name.toLowerCase(), item]));

/**
 * Builds the stored model document from seed data.
 * Categories and options that already exist (matched by name) keep their `_id`,
 * so configurations saved by users still point at the right options after a re-seed.
 */
export function buildModelDocument(
  data: ModelData,
  brandId: ObjectId,
  existing: Pick<Model, "_id" | "createdAt" | "optionCategories"> | null,
  now: Date,
): Model {
  const oldCategories = byName(existing?.optionCategories);

  const doc = {
    ...data,
    _id: existing?._id ?? new ObjectId(),
    brandId,
    optionCategories: data.optionCategories.map((category) => {
      const oldCategory = oldCategories.get(category.name.toLowerCase());
      const oldOptions = byName(oldCategory?.options);
      return {
        ...category,
        _id: oldCategory?._id ?? new ObjectId(),
        options: category.options.map((option) => ({
          ...option,
          _id: oldOptions.get(option.name.toLowerCase())?._id ?? new ObjectId(),
        })),
      };
    }),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  // Final check on the exact document that will be written.
  return modelSchema.parse(doc);
}
