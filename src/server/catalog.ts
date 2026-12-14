import "server-only";

import type {
  AdminBrand,
  AdminCar,
  CatalogBrand,
  CatalogCategory,
  CatalogModel,
  CatalogModelSummary,
} from "@/lib/catalog-types";
import { brandInputSchema, modelInputSchema } from "@/lib/validation/catalog";

import aurelia from "../../scripts/seed/data/aurelia.json";
import nordvik from "../../scripts/seed/data/nordvik.json";

/*
 * Temporary data source: reads the seed files so the pages can be built before
 * the database is connected. #25 replaces the function bodies with MongoDB
 * queries. The pages only depend on the function signatures below.
 */

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

const catalog = [nordvik, aurelia].map((file) => ({
  brand: brandInputSchema.parse(file.brand),
  models: file.models.map((model) => modelInputSchema.parse(model)),
}));

type StoredModel = (typeof catalog)[number]["models"][number];

function findPublishedBrand(slug: string) {
  return catalog.find(({ brand }) => brand.published && brand.slug === slug);
}

function toBrand({ slug, name, description, logo, theme }: CatalogBrand): CatalogBrand {
  return { slug, name, description, logo, theme };
}

function toModelSummary(model: StoredModel): CatalogModelSummary {
  const { slug, name, tagline, basePrice, specs, images } = model;
  return { slug, name, tagline, basePrice, specs, images };
}

/** The seed files have no ids. Names are unique within their parent, so they work as ids here. */
function toCategory(category: StoredModel["optionCategories"][number]): CatalogCategory {
  return {
    ...category,
    id: category.name,
    options: category.options
      .map((option) => ({ ...option, id: `${category.name}/${option.name}` }))
      .sort(byOrder),
  };
}

function toModel(model: StoredModel): CatalogModel {
  return {
    ...toModelSummary(model),
    optionCategories: model.optionCategories.map(toCategory).sort(byOrder),
  };
}

/** All published brands. */
export async function getBrands(): Promise<CatalogBrand[]> {
  return catalog.filter(({ brand }) => brand.published).map(({ brand }) => toBrand(brand));
}

/** One published brand, or `null` if the slug is unknown. */
export async function getBrandBySlug(slug: string): Promise<CatalogBrand | null> {
  const entry = findPublishedBrand(slug);
  return entry ? toBrand(entry.brand) : null;
}

/** The published models of a brand, without their options. */
export async function getModelsByBrand(brandSlug: string): Promise<CatalogModelSummary[]> {
  const models = findPublishedBrand(brandSlug)?.models ?? [];
  return models.filter((model) => model.published).map(toModelSummary);
}

/** One published model with its option categories in order, or `null` if it does not exist. */
export async function getModelWithOptions(
  brandSlug: string,
  modelSlug: string,
): Promise<CatalogModel | null> {
  const model = findPublishedBrand(brandSlug)?.models.find(
    (m) => m.published && m.slug === modelSlug,
  );
  return model ? toModel(model) : null;
}

/*
 * Admin panel. These include hidden brands and cars, so the pages that use them must
 * check the admin role before real data is connected (#60).
 */

/** Every brand with its cars, including hidden ones. */
export async function getAdminBrands(): Promise<AdminBrand[]> {
  return catalog.map(({ brand, models }) => ({
    ...toBrand(brand),
    published: brand.published,
    cars: models.map((model) => ({ ...toModel(model), published: model.published })),
  }));
}

/** One car for editing, or `null` if it does not exist. */
export async function getAdminCar(
  brandSlug: string,
  modelSlug: string,
): Promise<{ brand: AdminBrand; car: AdminCar } | null> {
  const brand = (await getAdminBrands()).find((b) => b.slug === brandSlug);
  const car = brand?.cars.find((c) => c.slug === modelSlug);
  return brand && car ? { brand, car } : null;
}
