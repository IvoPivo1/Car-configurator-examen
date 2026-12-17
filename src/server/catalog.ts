import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import {
  toAdminCar,
  toCatalogBrand,
  toCatalogModel,
  toCatalogModelSummary,
  type BrandDocument,
  type ModelDocument,
  type ModelSummaryDocument,
} from "@/lib/catalog-mapping";
import type {
  AdminBrand,
  AdminCar,
  CatalogBrand,
  CatalogModel,
  CatalogModelSummary,
} from "@/lib/catalog-types";
import { getCollections } from "@/lib/db/client";

/*
 * Reads brands, models and options from MongoDB.
 *
 * The catalogue rarely changes, so every read is cached for an hour. When the admin
 * panel saves a change it must call `updateTag(CATALOG_TAG)`, so customers see the
 * change straight away instead of after the hour.
 */

export const CATALOG_TAG = "catalog";

const brandFields = {
  _id: 1,
  slug: 1,
  name: 1,
  description: 1,
  logo: 1,
  theme: 1,
  published: 1,
} as const;

const modelSummaryFields = {
  _id: 1,
  brandId: 1,
  slug: 1,
  name: 1,
  tagline: 1,
  basePrice: 1,
  specs: 1,
  images: 1,
  published: 1,
} as const;

const modelFields = { ...modelSummaryFields, optionCategories: 1 } as const;

/** Cheapest model first. */
const modelOrder = { basePrice: 1, name: 1 } as const;

async function findPublishedBrand(slug: string): Promise<BrandDocument | null> {
  const { brands } = await getCollections();
  return brands.findOne<BrandDocument>({ slug, published: true }, { projection: brandFields });
}

/** All published brands. */
export async function getBrands(): Promise<CatalogBrand[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const { brands } = await getCollections();
  const docs = await brands
    .find<BrandDocument>({ published: true }, { projection: brandFields })
    .sort({ name: 1 })
    .toArray();
  return docs.map(toCatalogBrand);
}

/** One published brand, or `null` if the slug is unknown. */
export async function getBrandBySlug(slug: string): Promise<CatalogBrand | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const brand = await findPublishedBrand(slug);
  return brand ? toCatalogBrand(brand) : null;
}

/** The published models of a brand, without their options. */
export async function getModelsByBrand(brandSlug: string): Promise<CatalogModelSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const brand = await findPublishedBrand(brandSlug);
  if (!brand) return [];

  const { models } = await getCollections();
  const docs = await models
    .find<ModelSummaryDocument>(
      { brandId: brand._id, published: true },
      { projection: modelSummaryFields },
    )
    .sort(modelOrder)
    .toArray();
  return docs.map(toCatalogModelSummary);
}

/** One published model with its option categories in order, or `null` if it does not exist. */
export async function getModelWithOptions(
  brandSlug: string,
  modelSlug: string,
): Promise<CatalogModel | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const brand = await findPublishedBrand(brandSlug);
  if (!brand) return null;

  const { models } = await getCollections();
  const model = await models.findOne<ModelDocument>(
    { brandId: brand._id, slug: modelSlug, published: true },
    { projection: modelFields },
  );
  if (!model) return null;

  const catalogModel = toCatalogModel(model);
  // A category the admin has just added has no options yet. Customers skip it.
  return {
    ...catalogModel,
    optionCategories: catalogModel.optionCategories.filter((c) => c.options.length > 0),
  };
}

/*
 * Admin panel. These include hidden brands and cars, so only pages that call
 * `requireAdmin()` may use them.
 */

/** Every brand with its cars, including hidden ones. */
export async function getAdminBrands(): Promise<AdminBrand[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  const { brands, models } = await getCollections();
  const [brandDocs, modelDocs] = await Promise.all([
    brands.find<BrandDocument>({}, { projection: brandFields }).sort({ name: 1 }).toArray(),
    models.find<ModelDocument>({}, { projection: modelFields }).sort(modelOrder).toArray(),
  ]);

  return brandDocs.map((brand) => ({
    ...toCatalogBrand(brand),
    published: brand.published,
    cars: modelDocs.filter((model) => model.brandId.equals(brand._id)).map(toAdminCar),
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
