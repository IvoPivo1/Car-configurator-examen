import type { Brand, Model, Option, OptionCategory } from "@/lib/validation/catalog";

/*
 * Catalogue data as the UI uses it: plain objects with string ids, so it can be
 * passed from Server Components to Client Components.
 */

export type CatalogBrand = Pick<Brand, "slug" | "name" | "description" | "logo" | "theme">;

export type CatalogOption = Omit<Option, "_id"> & { id: string };

export type CatalogCategory = Omit<OptionCategory, "_id" | "options"> & {
  id: string;
  options: CatalogOption[];
};

/** A model without its options, for lists. `id` is what saved configurations point to. */
export type CatalogModelSummary = Pick<
  Model,
  "slug" | "name" | "tagline" | "basePrice" | "specs" | "images"
> & { id: string };

export type CatalogModel = CatalogModelSummary & { optionCategories: CatalogCategory[] };

/** A model as the admin panel sees it, including hidden ones. */
export type AdminCar = CatalogModel & Pick<Model, "published">;

export type AdminBrand = CatalogBrand & Pick<Brand, "published"> & { cars: AdminCar[] };
