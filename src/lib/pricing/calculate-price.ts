import type { CatalogCategory, CatalogModel, CatalogOption } from "@/lib/catalog-types";

import type { Selections } from "./selections";

export type PriceLine = { category: CatalogCategory; option: CatalogOption };

export type Price = {
  /** Price of the car without options, in whole kroner. */
  base: number;
  /** Every chosen option, in category and option order. */
  lines: PriceLine[];
  total: number;
};

/** Thrown when selections don't fit the model. Prices are never guessed. */
export class InvalidSelectionError extends Error {
  name = "InvalidSelectionError";
}

/**
 * Total price of a model with the chosen options. All amounts are whole kroner.
 * Throws `InvalidSelectionError` for unknown categories or options, for more than one
 * option in a single-choice category, and for a required category with nothing chosen.
 */
export function calculatePrice(model: CatalogModel, selections: Selections): Price {
  const categoryIds = new Set(model.optionCategories.map((c) => c.id));
  for (const id of Object.keys(selections)) {
    if (!categoryIds.has(id)) throw new InvalidSelectionError(`Unknown category "${id}"`);
  }

  const lines: PriceLine[] = [];
  for (const category of model.optionCategories) {
    const chosen = new Set(selections[category.id] ?? []);
    const single = category.selection === "single";

    if (single && chosen.size > 1) {
      throw new InvalidSelectionError(`Only one option can be chosen in "${category.name}"`);
    }
    if (single && category.required && chosen.size === 0) {
      throw new InvalidSelectionError(`An option must be chosen in "${category.name}"`);
    }
    for (const id of chosen) {
      if (!category.options.some((o) => o.id === id)) {
        throw new InvalidSelectionError(`Unknown option "${id}" in "${category.name}"`);
      }
    }
    for (const option of category.options) {
      if (chosen.has(option.id)) lines.push({ category, option });
    }
  }

  const total = lines.reduce((sum, line) => sum + line.option.price, model.basePrice);
  return { base: model.basePrice, lines, total };
}
