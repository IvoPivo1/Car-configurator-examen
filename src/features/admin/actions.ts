"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import {
  deleteCategory,
  deleteOption,
  saveCategory,
  saveOption,
  type EditResult,
} from "@/lib/admin/category-edits";
import { categoryFormSchema, formValues, optionFormSchema } from "@/lib/admin/forms";
import { unusedUploads } from "@/lib/admin/images";
import { fieldErrors } from "@/lib/validation/field-errors";
import { getCollections } from "@/lib/db/client";
import { optionCategorySchema, slugSchema, type OptionCategory } from "@/lib/validation/catalog";
import { CATALOG_TAG } from "@/server/catalog";
import { deleteUploads, readImage, uploadImage } from "@/server/images";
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

const carPath = (ref: CarRef) => `/admin/cars/${ref.brand}/${ref.model}`;

const isCarRef = (ref: CarRef) =>
  slugSchema.safeParse(ref.brand).success && slugSchema.safeParse(ref.model).success;

const categoriesSchema = z.array(optionCategorySchema);

/** Loads the car, applies `edit` to its categories and saves the result. */
async function editCategories(
  ref: CarRef,
  edit: (categories: OptionCategory[]) => EditResult,
): Promise<ActionState> {
  await requireAdmin(carPath(ref));
  if (!isCarRef(ref)) return error("This car doesn't exist.");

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

  // Pictures that were replaced or belonged to a deleted option, removed after answering.
  const unused = unusedUploads(car.optionCategories, checked.data);
  if (unused.length > 0) after(() => deleteUploads(unused));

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
  // Pictures are drawn on top of the car, so they need a see-through background.
  const picture = await readImage(formData.get("layer"), { transparent: true });
  if (!fields.success || !picture.ok) {
    return error("Check the fields below.", {
      ...(fields.success ? {} : fieldErrors(fields.error)),
      ...(picture.ok ? {} : { layer: picture.message }),
    });
  }

  if (!picture.image) {
    return editCategories(ref, (categories) =>
      saveOption(categories, categoryId, fields.data, optionId),
    );
  }

  // Only admins may store files, so the role is checked before uploading.
  await requireAdmin(carPath(ref));
  if (!isCarRef(ref)) return error("This car doesn't exist.");

  let layer: string;
  try {
    layer = await uploadImage(`options/${ref.brand}/${ref.model}`, picture.image);
  } catch (uploadError) {
    console.error("Picture upload failed", uploadError);
    return error("The picture couldn't be uploaded. Try again, or save without a new picture.", {
      layer: "Upload failed",
    });
  }

  let saved = false;
  try {
    const result = await editCategories(ref, (categories) =>
      saveOption(categories, categoryId, { ...fields.data, layer }, optionId),
    );
    saved = result.status === "saved";
    return result;
  } finally {
    // Nothing points to the new picture if saving didn't work.
    if (!saved) await deleteUploads([layer]);
  }
}

export async function deleteOptionAction(
  ref: CarRef,
  categoryId: string,
  optionId: string,
): Promise<ActionState> {
  return editCategories(ref, (categories) => deleteOption(categories, categoryId, optionId));
}
