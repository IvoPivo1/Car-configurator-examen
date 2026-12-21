import type { CatalogModel } from "@/lib/catalog-types";
import type { SavedConfiguration } from "@/lib/db/configurations";
import { formatPrice } from "@/lib/format-price";
import { calculatePrice } from "@/lib/pricing/calculate-price";
import { resolveSelections, type Selections } from "@/lib/pricing/selections";
import type { PublishedCar } from "@/server/catalog";

import type { SavedItem } from "./saved-list";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Europe/Oslo",
});

/** The option pictures to draw on the outside of the car, as the configurator does. */
export function exteriorLayers(model: CatalogModel, saved: Selections): string[] {
  const { lines } = calculatePrice(model, resolveSelections(model, saved));
  return lines
    .filter(({ category }) => category.view === "exterior")
    .flatMap(({ option }) => (option.layer ? [option.layer] : []));
}

/** A saved configuration with its car, ready for the list. */
export function toSavedItem(configuration: SavedConfiguration, cars: PublishedCar[]): SavedItem {
  const found = cars.find(({ model }) => model.id === configuration.modelId);
  return {
    id: configuration.id,
    name: configuration.name,
    car: found
      ? {
          name: `${found.brand.name} ${found.model.name}`,
          editHref: `/account/configurations/${configuration.id}/edit`,
          picture: {
            base: found.model.images.exterior,
            layers: exteriorLayers(found.model, configuration.selections),
          },
        }
      : null,
    total: formatPrice(configuration.totalPrice),
    updated: {
      iso: configuration.updatedAt.toISOString(),
      label: dateFormat.format(configuration.updatedAt),
    },
  };
}
