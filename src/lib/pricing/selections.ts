import type { CatalogCategory, CatalogModel } from "@/lib/catalog-types";

/** The chosen option ids per category id. A single-choice category has at most one. */
export type Selections = Record<string, string[]>;

/** The options that are chosen from the start. */
export function defaultSelections(model: CatalogModel): Selections {
  return Object.fromEntries(
    model.optionCategories.map((category) => [
      category.id,
      category.options.filter((o) => o.isDefault).map((o) => o.id),
    ]),
  );
}

/**
 * Makes saved or partial selections fit the model as it is now.
 * Options that no longer exist are dropped, a single-choice category keeps at most one,
 * and a required category with nothing chosen falls back to its default.
 */
export function resolveSelections(model: CatalogModel, saved: Selections = {}): Selections {
  const defaults = defaultSelections(model);
  return Object.fromEntries(
    model.optionCategories.map((category) => {
      const known = new Set(category.options.map((o) => o.id));
      let ids = [...new Set(saved[category.id] ?? defaults[category.id])].filter((id) =>
        known.has(id),
      );
      if (category.selection === "single") ids = ids.slice(0, 1);
      if (category.selection === "single" && category.required && ids.length === 0) {
        ids = defaults[category.id];
      }
      return [category.id, ids];
    }),
  );
}

/**
 * True if some of the saved choices are gone from the model, so `resolveSelections`
 * left them out or chose the default instead. Categories added since are not counted.
 */
export function hasLostChoices(model: CatalogModel, saved: Selections): boolean {
  const resolved = resolveSelections(model, saved);
  return Object.entries(saved).some(([categoryId, ids]) =>
    ids.some((id) => !resolved[categoryId]?.includes(id)),
  );
}

/** Selections after choosing `optionId` in a single-choice category, or `null` for None. */
export function selectOption(
  selections: Selections,
  category: CatalogCategory,
  optionId: string | null,
): Selections {
  if (optionId === null && category.required) return selections;
  return { ...selections, [category.id]: optionId === null ? [] : [optionId] };
}

/** Selections after ticking or unticking `optionId` in a multiple-choice category. */
export function toggleOption(
  selections: Selections,
  category: CatalogCategory,
  optionId: string,
): Selections {
  const current = selections[category.id] ?? [];
  const next = current.includes(optionId)
    ? current.filter((id) => id !== optionId)
    : [...current, optionId];
  // Keep the order of the option list, so the summary always lists them the same way.
  const order = category.options.map((o) => o.id);
  return { ...selections, [category.id]: order.filter((id) => next.includes(id)) };
}
