import { ObjectId } from "mongodb";

import type { Option, OptionCategory } from "@/lib/validation/catalog";

/*
 * The changes the admin panel makes to a car's option categories, as pure functions:
 * they take the current list and return a new one, so they are easy to test. The
 * Server Actions in features/admin/actions.ts load the car, call one of these and
 * save the result.
 */

export type CategoryFields = Pick<OptionCategory, "name" | "selection" | "required" | "view"> & {
  /** Place in the configurator, starting at 1. */
  position: number;
};

export type OptionFields = Pick<Option, "name" | "detail" | "price" | "colour" | "isDefault"> & {
  /** Place in the list, starting at 1. */
  position: number;
  /** Address of a newly uploaded picture. Left out, the current picture is kept. */
  layer?: string;
};

/** What went wrong, and which form field it belongs to (if any). */
export type EditError = { field?: string; message: string };

export type EditResult = { ok: true; categories: OptionCategory[] } | ({ ok: false } & EditError);

const fail = (message: string, field?: string): EditResult => ({ ok: false, message, field });

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

/** Puts `item` at `position` (1-based, clamped) and numbers the list 0, 1, 2… again. */
function placeAt<T extends { order: number }>(list: T[], item: T, position: number): T[] {
  const index = Math.min(Math.max(position - 1, 0), list.length);
  const next = [...list];
  next.splice(index, 0, item);
  return next.map((entry, order) => ({ ...entry, order }));
}

const renumber = <T extends { order: number }>(list: T[]) =>
  list.map((entry, order) => ({ ...entry, order }));

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Keeps the default rules: a single-choice category has at most one default, and a
 * required one with options always has exactly one (the first, if none is set).
 * Multiple-choice categories are never required.
 */
export function withValidDefaults(category: OptionCategory): OptionCategory {
  if (category.selection === "multiple") return { ...category, required: false };

  let seenDefault = false;
  let options = category.options.map((option) => {
    const isDefault = option.isDefault && !seenDefault;
    seenDefault ||= isDefault;
    return { ...option, isDefault };
  });
  if (category.required && !seenDefault && options.length > 0) {
    options = options.map((option, i) => ({ ...option, isDefault: i === 0 }));
  }
  return { ...category, options };
}

/** Adds a category, or changes the one with `categoryId`. */
export function saveCategory(
  categories: OptionCategory[],
  fields: CategoryFields,
  categoryId?: string,
): EditResult {
  const sorted = [...categories].sort(byOrder);
  const existing = categoryId ? sorted.find((c) => c._id.toHexString() === categoryId) : undefined;
  if (categoryId && !existing) return fail("This category no longer exists. Reload the page.");

  const others = sorted.filter((c) => c !== existing);
  if (others.some((c) => sameName(c.name, fields.name))) {
    return fail(`There is already a category called ${fields.name}.`, "name");
  }

  const category = withValidDefaults({
    _id: existing?._id ?? new ObjectId(),
    options: existing?.options ?? [],
    order: 0,
    name: fields.name,
    selection: fields.selection,
    required: fields.required,
    view: fields.view,
  });

  return { ok: true, categories: placeAt(others, category, fields.position) };
}

export function deleteCategory(categories: OptionCategory[], categoryId: string): EditResult {
  const sorted = [...categories].sort(byOrder);
  const remaining = sorted.filter((c) => c._id.toHexString() !== categoryId);
  if (remaining.length === sorted.length) return fail("This category no longer exists.");
  return { ok: true, categories: renumber(remaining) };
}

/** Adds an option to a category, or changes the one with `optionId`. */
export function saveOption(
  categories: OptionCategory[],
  categoryId: string,
  fields: OptionFields,
  optionId?: string,
): EditResult {
  const category = categories.find((c) => c._id.toHexString() === categoryId);
  if (!category) return fail("This category no longer exists. Reload the page.");

  const sorted = [...category.options].sort(byOrder);
  const existing = optionId ? sorted.find((o) => o._id.toHexString() === optionId) : undefined;
  if (optionId && !existing) return fail("This option no longer exists. Reload the page.");

  let others = sorted.filter((o) => o !== existing);
  if (others.some((o) => sameName(o.name, fields.name))) {
    return fail(`${category.name} already has an option called ${fields.name}.`, "name");
  }

  const single = category.selection === "single";
  if (single && category.required && existing?.isDefault && !fields.isDefault) {
    return fail(
      "Customers must choose one here, so one option has to be chosen from the start. Make another option the default instead.",
      "isDefault",
    );
  }
  // Only one option can be chosen from the start in a single-choice category.
  if (single && fields.isDefault) others = others.map((o) => ({ ...o, isDefault: false }));

  const option: Option = {
    // Keeps the pictures that this form doesn't change.
    ...existing,
    _id: existing?._id ?? new ObjectId(),
    order: 0,
    name: fields.name,
    detail: fields.detail,
    price: fields.price,
    isDefault: fields.isDefault,
  };
  // Set the colour, or leave the key out: MongoDB would store `undefined` as null.
  if (fields.colour) option.colour = fields.colour;
  else delete option.colour;
  if (fields.layer) option.layer = fields.layer;

  const updated = withValidDefaults({
    ...category,
    options: placeAt(others, option, fields.position),
  });
  return { ok: true, categories: categories.map((c) => (c === category ? updated : c)) };
}

/** Removes an option. In a required category another option becomes the default if needed. */
export function deleteOption(
  categories: OptionCategory[],
  categoryId: string,
  optionId: string,
): EditResult {
  const category = categories.find((c) => c._id.toHexString() === categoryId);
  const options = category ? [...category.options].sort(byOrder) : [];
  const remaining = options.filter((o) => o._id.toHexString() !== optionId);
  if (!category || remaining.length === options.length) {
    return fail("This option no longer exists.");
  }

  const updated = withValidDefaults({ ...category, options: renumber(remaining) });
  return { ok: true, categories: categories.map((c) => (c === category ? updated : c)) };
}
