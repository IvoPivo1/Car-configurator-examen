"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import {
  addSuggestedCategories,
  copyCategories,
  deleteCategory,
  deleteOption,
  saveCategory,
  saveOption,
  savePrices,
  type EditResult,
} from "@/lib/admin/category-edits";
import {
  brandFormSchema,
  carFormSchema,
  categoryFormSchema,
  copyFormSchema,
  formValues,
  optionFormSchema,
  pricesFormSchema,
} from "@/lib/admin/forms";
import { carUploads, unusedUploads } from "@/lib/admin/images";
import {
  carPictures,
  isStandIn,
  missingPictures,
  pictureErrors,
  STAND_IN,
  type CarPicture,
} from "@/lib/admin/readiness";
import { fieldErrors } from "@/lib/validation/field-errors";
import { getCollections } from "@/lib/db/client";
import {
  brandSchema,
  modelSchema,
  optionCategorySchema,
  slugSchema,
  type Model,
  type OptionCategory,
} from "@/lib/validation/catalog";
import { CATALOG_TAG } from "@/server/catalog";
import { deleteUploads, readImage, uploadImage, type CheckedImage } from "@/server/images";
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

/** Adds the ticked ready-made categories. */
export async function addCategoriesAction(
  ref: CarRef,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const names = formData.getAll("category").filter((value) => typeof value === "string");
  return editCategories(ref, (categories) => addSuggestedCategories(categories, names));
}

/** Copies the ticked categories from another car, without its pictures. */
export async function copyCategoriesAction(
  ref: CarRef,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  // Checked before the other car is read: it can be a hidden one.
  await requireAdmin(carPath(ref));
  const fields = copyFormSchema.safeParse({
    car: formData.get("car"),
    categoryIds: formData.getAll("category"),
  });
  if (!fields.success) return error("Choose a car and what to copy.");

  const { car, categoryIds } = fields.data;
  const { brands, models } = await getCollections();
  const brand = await brands.findOne({ slug: car.brand }, { projection: { _id: 1 } });
  const source = brand && (await models.findOne({ brandId: brand._id, slug: car.model }));
  if (!source) return error("The car to copy from doesn't exist any more.");

  return editCategories(ref, (categories) =>
    copyCategories(categories, source.optionCategories, categoryIds),
  );
}

/** Saves the prices changed in the option list. Errors are given per option id. */
export async function savePricesAction(
  ref: CarRef,
  prices: Record<string, string>,
): Promise<ActionState> {
  const fields = pricesFormSchema.safeParse(prices);
  if (!fields.success) return error("Check the prices below.", fieldErrors(fields.error));
  return editCategories(ref, (categories) => savePrices(categories, fields.data));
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

/*
 * Cars and brands. The pictures are uploaded first, then the document is stored. If
 * storing fails, the new pictures are deleted again, so nothing points nowhere.
 */

const checkFields = "Check the fields below.";
const takenSlug = "Something else already uses this web address. Choose another one.";

/** The pictures chosen in the form, or the error for each one that can't be used. */
async function readPictures<K extends string>(
  formData: FormData,
  names: readonly K[],
  transparent: boolean,
): Promise<{ images: Partial<Record<K, CheckedImage>>; errors: Partial<Record<K, string>> }> {
  const images: Partial<Record<K, CheckedImage>> = {};
  const errors: Partial<Record<K, string>> = {};
  for (const name of names) {
    const picture = await readImage(formData.get(name), { transparent });
    if (!picture.ok) errors[name] = picture.message;
    else if (picture.image) images[name] = picture.image;
  }
  return { images, errors };
}

/** Keys with `undefined` would be stored as `null`, which the catalogue rules refuse. */
const defined = <T extends object>(value: T) =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;

/** Uploads the pictures and runs `store` with their addresses. Deletes them again if it fails. */
async function storeWithPictures<K extends string>(
  folder: string,
  images: Partial<Record<K, CheckedImage>>,
  store: (urls: Partial<Record<K, string>>) => Promise<ActionState>,
): Promise<ActionState> {
  const urls: Partial<Record<K, string>> = {};
  let saved = false;
  try {
    for (const [name, image] of Object.entries(images) as [K, CheckedImage][]) {
      urls[name] = await uploadImage(folder, image);
    }
  } catch (uploadError) {
    console.error("Picture upload failed", uploadError);
    await deleteUploads(Object.values(urls));
    return error("The pictures couldn't be uploaded. Try again.");
  }
  try {
    const result = await store(urls);
    saved = result.status === "saved";
    return result;
  } catch (storeError) {
    // Two saves with the same address at the same time: the unique index refuses the second.
    if (storeError instanceof MongoServerError && storeError.code === 11000) {
      return error(checkFields, { slug: takenSlug });
    }
    throw storeError;
  } finally {
    if (!saved) await deleteUploads(Object.values(urls) as string[]);
  }
}

const changedConcurrently = () =>
  error("Someone else changed this at the same time. Reload the page and try again.");

/** Saves a new car (no `ref`) or the details of an existing one. */
export async function saveCarAction(
  ref: CarRef | undefined,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin(ref ? `${carPath(ref)}/details` : "/admin/cars/new");
  if (ref && !isCarRef(ref)) return error("This car doesn't exist.");

  const fields = carFormSchema.safeParse(formValues(formData));
  const pictures = await readPictures(formData, carPictures, false);
  if (!fields.success || Object.keys(pictures.errors).length > 0) {
    return error(checkFields, {
      ...(fields.success ? {} : fieldErrors(fields.error)),
      ...pictures.errors,
    });
  }

  const { brands, models } = await getCollections();
  let car: Model | null = null;
  if (ref) {
    const oldBrand = await brands.findOne({ slug: ref.brand }, { projection: { _id: 1 } });
    car = oldBrand && (await models.findOne({ brandId: oldBrand._id, slug: ref.model }));
    if (!car) return error("This car doesn't exist any more.");
  }

  // A hidden car may still lack pictures. An existing one keeps those that aren't replaced.
  const lacking = car ? missingPictures(car.images) : carPictures;
  const problems = pictureErrors({
    hasPicture: carPictures.filter((name) => pictures.images[name] || !lacking.includes(name)),
    mainAlt: fields.data.mainAlt,
    published: fields.data.published,
  });
  if (Object.keys(problems).length > 0) return error(checkFields, problems);

  const {
    brand: brandSlug,
    slug,
    mainAlt,
    range,
    acceleration,
    power,
    seats,
    ...details
  } = fields.data;
  const brand = await brands.findOne({ slug: brandSlug }, { projection: { _id: 1 } });
  if (!brand) return error(checkFields, { brand: "This brand doesn't exist any more." });

  const taken = await models.findOne(
    { brandId: brand._id, slug, ...(car && { _id: { $ne: car._id } }) },
    { projection: { _id: 1 } },
  );
  if (taken) return error(checkFields, { slug: takenSlug });

  const result = await storeWithPictures<CarPicture>(
    `cars/${brandSlug}/${slug}`,
    pictures.images,
    async (urls) => {
      const now = new Date();
      const mainSrc = urls.main ?? car?.images.main.src ?? STAND_IN.main;
      const checked = modelSchema.safeParse({
        ...(car ?? { _id: new ObjectId(), optionCategories: [], createdAt: now }),
        ...details,
        brandId: brand._id,
        slug,
        specs: defined({ bodyType: car?.specs.bodyType, range, acceleration, power, seats }),
        images: {
          main: {
            src: mainSrc,
            alt: isStandIn(mainSrc)
              ? `Drawing of a car. ${details.name} has no picture yet.`
              : mainAlt,
          },
          exterior: urls.exterior ?? car?.images.exterior ?? STAND_IN.exterior,
          interior: urls.interior ?? car?.images.interior ?? STAND_IN.interior,
        },
        updatedAt: now,
      });
      if (!checked.success) {
        console.error("Car form broke the catalogue rules", checked.error.issues);
        return error("This car can't be saved. Reload the page and try again.");
      }

      if (!car) {
        await models.insertOne(checked.data);
      } else {
        // Only if nobody changed the car (or its options) since it was loaded.
        const replaced = await models.replaceOne(
          { _id: car._id, updatedAt: car.updatedAt },
          checked.data,
        );
        if (replaced.matchedCount === 0) return changedConcurrently();
      }

      updateTag(CATALOG_TAG);
      if (car) {
        const replacedPictures = carPictures
          .filter((name) => urls[name])
          .map((name) => (name === "main" ? car.images.main.src : car.images[name]));
        after(() => deleteUploads(replacedPictures));
      }
      return { status: "saved", at: Date.now() };
    },
  );

  if (result.status !== "saved") return result;
  const path = `/admin/cars/${brandSlug}/${slug}`;
  // A new car goes on to its options; a car with a new address to its new page.
  if (!car) redirect(path);
  if (ref && path !== carPath(ref)) redirect(`${path}/details`);
  return result;
}

/** Shows a car to customers or hides it, without opening its details. */
export async function setCarPublishedAction(ref: CarRef, published: boolean): Promise<ActionState> {
  await requireAdmin(`${carPath(ref)}/preview`);
  if (!isCarRef(ref) || typeof published !== "boolean") return error("This car doesn't exist.");

  const { brands, models } = await getCollections();
  const brand = await brands.findOne({ slug: ref.brand }, { projection: { _id: 1 } });
  const car = brand && (await models.findOne({ brandId: brand._id, slug: ref.model }));
  if (!car) return error("This car doesn't exist any more.");
  if (published && missingPictures(car.images).length > 0) {
    return error("Add the missing pictures before you show the car to customers.");
  }

  const saved = await models.updateOne(
    { _id: car._id, updatedAt: car.updatedAt },
    { $set: { published, updatedAt: new Date() } },
  );
  if (saved.matchedCount === 0) return changedConcurrently();

  updateTag(CATALOG_TAG);
  return { status: "saved", at: Date.now() };
}

/** Deletes a car with its options and pictures, and goes back to the list of cars. */
export async function deleteCarAction(ref: CarRef): Promise<ActionState> {
  await requireAdmin(`${carPath(ref)}/details`);
  if (!isCarRef(ref)) return error("This car doesn't exist.");

  const { brands, models } = await getCollections();
  const brand = await brands.findOne({ slug: ref.brand }, { projection: { _id: 1 } });
  const car = brand && (await models.findOneAndDelete({ brandId: brand._id, slug: ref.model }));
  if (!car) return error("This car doesn't exist any more.");

  updateTag(CATALOG_TAG);
  after(() => deleteUploads(carUploads(car)));
  redirect("/admin");
}

/** Saves a new brand (no `slug`) or changes an existing one. */
export async function saveBrandAction(
  slug: string | undefined,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin(slug ? `/admin/brands/${slug}` : "/admin/brands/new");
  if (slug !== undefined && !slugSchema.safeParse(slug).success) {
    return error("This brand doesn't exist.");
  }

  const fields = brandFormSchema.safeParse(formValues(formData));
  // The logo sits on the page and the brand bar, so it needs a see-through background.
  const pictures = await readPictures(formData, ["logo"] as const, true);
  if (!fields.success || pictures.errors.logo) {
    return error(checkFields, {
      ...(fields.success ? {} : fieldErrors(fields.error)),
      ...pictures.errors,
    });
  }

  const { brands } = await getCollections();
  const brand = slug === undefined ? null : await brands.findOne({ slug });
  if (slug !== undefined && !brand) return error("This brand doesn't exist any more.");
  if (!brand && !pictures.images.logo) return error(checkFields, { logo: "Choose a logo" });

  const { name, description, published, ...colours } = fields.data;
  const taken = await brands.findOne(
    { slug: fields.data.slug, ...(brand && { _id: { $ne: brand._id } }) },
    { projection: { _id: 1 } },
  );
  if (taken) return error(checkFields, { slug: takenSlug });

  const result = await storeWithPictures(
    `brands/${fields.data.slug}`,
    pictures.images,
    async (urls) => {
      const now = new Date();
      const checked = brandSchema.safeParse({
        ...(brand ?? { _id: new ObjectId(), createdAt: now }),
        slug: fields.data.slug,
        name,
        description,
        published,
        logo: { src: urls.logo ?? brand?.logo.src, alt: `${name} logo` },
        // The page itself stays white with dark text; only the brand colours change.
        theme: { background: "#FFFFFF", text: "#1A1A1A", ...brand?.theme, ...colours },
        updatedAt: now,
      });
      if (!checked.success) {
        console.error("Brand form broke the catalogue rules", checked.error.issues);
        return error("This brand can't be saved. Reload the page and try again.");
      }

      if (!brand) {
        await brands.insertOne(checked.data);
      } else {
        const replaced = await brands.replaceOne(
          { _id: brand._id, updatedAt: brand.updatedAt },
          checked.data,
        );
        if (replaced.matchedCount === 0) return changedConcurrently();
      }

      updateTag(CATALOG_TAG);
      if (brand && urls.logo) after(() => deleteUploads([brand.logo.src]));
      return { status: "saved", at: Date.now() };
    },
  );

  if (result.status !== "saved") return result;
  // A new brand goes on to its first car.
  if (!brand) redirect(`/admin/cars/new?brand=${fields.data.slug}`);
  if (fields.data.slug !== slug) redirect(`/admin/brands/${fields.data.slug}`);
  return result;
}

/** Deletes a brand with all its cars and pictures, and goes back to the list of cars. */
export async function deleteBrandAction(slug: string): Promise<ActionState> {
  await requireAdmin(`/admin/brands/${slug}`);
  if (!slugSchema.safeParse(slug).success) return error("This brand doesn't exist.");

  const { brands, models } = await getCollections();
  const brand = await brands.findOne({ slug });
  if (!brand) return error("This brand doesn't exist any more.");

  // The cars first: if something fails halfway, the brand is still there to try again.
  const cars = await models.find({ brandId: brand._id }).toArray();
  await models.deleteMany({ brandId: brand._id });
  await brands.deleteOne({ _id: brand._id });

  updateTag(CATALOG_TAG);
  after(() => deleteUploads([brand.logo.src, ...cars.flatMap(carUploads)]));
  redirect("/admin");
}
