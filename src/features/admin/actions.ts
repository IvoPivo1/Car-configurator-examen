"use server";

import { updateTag } from "next/cache";
import { z } from "zod";

import {
  deleteCategory,
  deleteOption,
  saveCategory,
  saveOption,
  type EditResult,
} from "@/lib/admin/category-edits";
import { categoryFormSchema, formValues, optionFormSchema } from "@/lib/admin/forms";
import { fieldErrors } from "@/lib/validation/field-errors";
import { getCollections } from "@/lib/db/client";
import { optionCategorySchema, slugSchema, type OptionCategory } from "@/lib/validation/catalog";
import { CATALOG_TAG } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

/*
 * Saving from the admin panel. Every action checks the admin role itself, because
 * a Server Action can be called without opening the page.
 */

export type ActionState = {
  status: "idle" | "saved" | "error";
  /** Shown above the form. */
  message?: string;
  /** Shown under each field. */
  errors?: Partial<Record<string, string>>;
  /** Changes on every answer, so the form can tell two answers apart. */
  at: number;
};

/** The car being edited, from the address of the admin page. */
export type CarRef = { brand: string; model: string };

const error = (message: string, errors?: Partial<Record<string, string>>): ActionState => ({
  status: "error",
  message,
  errors,
  at: Date.now(),
});

const categoriesSchema = z.array(optionCategorySchema);

/** Loads the car, applies `edit` to its categories and saves the result. */
async function editCategories(
  ref: CarRef,
  edit: (categories: OptionCategory[]) => EditResult,
): Promise<ActionState> {
  await requireAdmin(`/admin/cars/${ref.brand}/${ref.model}`);

  if (!slugSchema.safeParse(ref.brand).success || !slugSchema.safeParse(ref.model).success) {
    return error("This car doesn't exist.");
  }

  const { brands, models } = await getCollections();
  const brand = await brands.findOne({ slug: ref.brand }, { projection: { _id: 1 } });
  const car = brand && (await models.findOne({ brandId: brand._id, slug: ref.model }));
  if (!car) return error("This car doesn't exist any more.");

  const result = edit(car.optionCategories);
  if (!result.ok) {
    return result.field
      ? error("Check the fields below.", { [result.field]: result.message })
      : error(result.message);
  }

  // The edit functions keep the rules, but check once more before anything is stored.
  const checked = categoriesSchema.safeParse(result.categories);
  if (!checked.success) {
    console.error("Admin edit broke the catalogue rules", checked.error.issues);
    return error("This change can't be saved. Reload the page and try again.");
  }

  // Only save if nobody else changed the car since it was loaded.
  const saved = await models.updateOne(
    { _id: car._id, updatedAt: car.updatedAt },
    { $set: { optionCategories: checked.data, updatedAt: new Date() } },
  );
  if (saved.matchedCount === 0) {
    return error("Someone else changed this car at the same time. Reload the page and try again.");
  }

  // Customers and the admin panel see the change straight away.
  updateTag(CATALOG_TAG);
  return { status: "saved", at: Date.now() };
}

export async function saveCategoryAction(
  ref: CarRef,
  categoryId: string | undefined,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const fields = categoryFormSchema.safeParse(formValues(formData));
  if (!fields.success) return error("Check the fields below.", fieldErrors(fields.error));
  return editCategories(ref, (categories) => saveCategory(categories, fields.data, categoryId));
}

export async function deleteCategoryAction(ref: CarRef, categoryId: string): Promise<ActionState> {
  return editCategories(ref, (categories) => deleteCategory(categories, categoryId));
}

export async function saveOptionAction(
  ref: CarRef,
  categoryId: string,
  optionId: string | undefined,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const fields = optionFormSchema.safeParse(formValues(formData));
  if (!fields.success) return error("Check the fields below.", fieldErrors(fields.error));
  return editCategories(ref, (categories) =>
    saveOption(categories, categoryId, fields.data, optionId),
  );
}

export async function deleteOptionAction(
  ref: CarRef,
  categoryId: string,
  optionId: string,
): Promise<ActionState> {
  return editCategories(ref, (categories) => deleteOption(categories, categoryId, optionId));
}
