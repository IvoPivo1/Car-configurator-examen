import type {
  AdminCar,
  CatalogBrand,
  CatalogCategory,
  CatalogModel,
  CatalogModelSummary,
  CatalogOption,
} from "@/lib/catalog-types";
import type { Brand, Model, Option, OptionCategory } from "@/lib/validation/catalog";

/*
 * Turns database documents into the plain objects the pages use. Only the fields
 * the UI needs are copied, so ObjectIds, dates and `brandId` never reach the browser.
 */

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export type BrandDocument = Pick<
  Brand,
  "_id" | "slug" | "name" | "description" | "logo" | "theme" | "published"
>;

export type ModelSummaryDocument = Pick<
  Model,
  "_id" | "brandId" | "slug" | "name" | "tagline" | "basePrice" | "specs" | "images" | "published"
>;

export type ModelDocument = ModelSummaryDocument & Pick<Model, "optionCategories">;

export function toCatalogBrand({
  slug,
  name,
  description,
  logo,
  theme,
}: BrandDocument): CatalogBrand {
  return { slug, name, description, logo, theme };
}

export function toCatalogModelSummary(model: ModelSummaryDocument): CatalogModelSummary {
  const { _id, slug, name, tagline, basePrice, specs, images } = model;
  return { id: _id.toHexString(), slug, name, tagline, basePrice, specs, images };
}

export function toCatalogOption(option: Option): CatalogOption {
  const { _id, name, detail, price, colour, image, layer, isDefault, order } = option;
  return { id: _id.toHexString(), name, detail, price, colour, image, layer, isDefault, order };
}

export function toCatalogCategory(category: OptionCategory): CatalogCategory {
  const { _id, name, selection, required, order, view, options } = category;
  return {
    id: _id.toHexString(),
    name,
    selection,
    required,
    order,
    view,
    options: options.map(toCatalogOption).sort(byOrder),
  };
}

export function toCatalogModel(model: ModelDocument): CatalogModel {
  return {
    ...toCatalogModelSummary(model),
    optionCategories: model.optionCategories.map(toCatalogCategory).sort(byOrder),
  };
}

/** A category the admin has just added has no options yet, so customers skip it. */
export const withoutEmptyCategories = (model: CatalogModel): CatalogModel => ({
  ...model,
  optionCategories: model.optionCategories.filter((c) => c.options.length > 0),
});

/** A model as customers see it. */
export const toCustomerModel = (model: ModelDocument): CatalogModel =>
  withoutEmptyCategories(toCatalogModel(model));

export function toAdminCar(model: ModelDocument): AdminCar {
  return { ...toCatalogModel(model), published: model.published };
}
