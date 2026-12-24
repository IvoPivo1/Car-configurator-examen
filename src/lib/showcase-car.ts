import type { CatalogCategory, CatalogModel, CatalogOption } from "./catalog-types";
import { luminance } from "./color/contrast";

/** The category with only the options that have a sample colour and a picture. */
const withSamples = (category: CatalogCategory): CatalogCategory => ({
  ...category,
  options: category.options.filter((o) => o.colour && o.layer),
});

/** The categories customers choose one option from and see change, in the car or outside it. */
const visibleChoices = (model: CatalogModel, view: "exterior" | "interior") =>
  model.optionCategories
    .filter((category) => category.selection === "single" && category.view === view)
    .map(withSamples)
    // With one there is nothing to try.
    .filter((category) => category.options.length >= 2);

/**
 * The car to show on the home page: the one with the most colours that have a picture.
 * `null` if no car has at least two, because then there is nothing to try.
 */
export function pickShowcaseCar<T extends { model: CatalogModel }>(
  cars: T[],
): (T & { category: CatalogCategory }) | null {
  let best: (T & { category: CatalogCategory }) | null = null;
  for (const car of cars) {
    for (const category of visibleChoices(car.model, "exterior")) {
      if (category.options.length > (best?.category.options.length ?? 0)) {
        best = { ...car, category };
      }
    }
  }
  return best;
}

/** The car's interior, if there are at least two to choose between. */
export const interiorChoice = (model: CatalogModel): CatalogCategory | null =>
  visibleChoices(model, "interior")[0] ?? null;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** How far apart two hex colours are. Only good for comparing. */
const distance = (a: string, b: string) =>
  rgb(a).reduce((sum, value, i) => sum + (value - rgb(b)[i]) ** 2, 0);

/** The option whose sample colour is closest to `hex`. Every option must have a colour. */
export const nearestColour = (options: CatalogOption[], hex: string): CatalogOption =>
  options.reduce((best, option) =>
    distance(option.colour!, hex) < distance(best.colour!, hex) ? option : best,
  );

/** The option with the lightest sample colour. Every option must have a colour. */
export const lightest = (options: CatalogOption[]): CatalogOption =>
  options.reduce((best, option) =>
    luminance(option.colour!) > luminance(best.colour!) ? option : best,
  );
