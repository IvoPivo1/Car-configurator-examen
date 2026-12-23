import type { CatalogCategory, CatalogModel } from "./catalog-types";

/**
 * The car to show on the home page: the one with the most colours that have a picture.
 * `null` if no car has at least two, because then there is nothing to try.
 */
export function pickShowcaseCar<T extends { model: CatalogModel }>(
  cars: T[],
): (T & { category: CatalogCategory }) | null {
  let best: (T & { category: CatalogCategory }) | null = null;
  for (const car of cars) {
    for (const category of car.model.optionCategories) {
      if (category.selection !== "single" || category.view !== "exterior") continue;
      const options = category.options.filter((o) => o.colour && o.layer);
      if (options.length >= 2 && options.length > (best?.category.options.length ?? 0)) {
        best = { ...car, category: { ...category, options } };
      }
    }
  }
  return best;
}
