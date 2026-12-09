import type { Collection, Db } from "mongodb";

import type { Brand, Configuration, Model } from "@/lib/validation/catalog";

export const COLLECTIONS = {
  brands: "brands",
  models: "models",
  configurations: "configurations",
} as const;

export type Collections = {
  brands: Collection<Brand>;
  models: Collection<Model>;
  configurations: Collection<Configuration>;
};

/** Typed accessors for the app's own collections. */
export function collections(db: Db): Collections {
  return {
    brands: db.collection<Brand>(COLLECTIONS.brands),
    models: db.collection<Model>(COLLECTIONS.models),
    configurations: db.collection<Configuration>(COLLECTIONS.configurations),
  };
}
