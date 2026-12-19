import { ObjectId, type Db } from "mongodb";

import { toCustomerModel } from "@/lib/catalog-mapping";
import type { CatalogModel } from "@/lib/catalog-types";
import { calculatePrice, InvalidSelectionError } from "@/lib/pricing/calculate-price";
import type { Selections } from "@/lib/pricing/selections";
import { configurationSchema, type Configuration } from "@/lib/validation/catalog";
import {
  configurationInputSchema,
  configurationUpdateSchema,
  isObjectIdHex,
  toSelections,
  toStoredSelections,
} from "@/lib/validation/configuration";
import { fieldErrors, type FieldErrors } from "@/lib/validation/field-errors";

import { collections } from "./collections";

/*
 * Saved configurations, always for one user.
 *
 * Every query filters on `userId`, and `userId` must come from the session, never from
 * the request. Someone else's configuration is reported as not found, the same as one
 * that does not exist, so ids can't be probed. App code uses the wrappers in
 * `src/server/configurations.ts`, which read the user from the session themselves.
 */

/** A saved configuration as the pages use it: plain data with string ids. */
export type SavedConfiguration = {
  id: string;
  modelId: string;
  name: string;
  /** The chosen option ids per category id, as when it was saved. */
  selections: Selections;
  /** Price when it was saved or last changed, whole NOK. */
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
};

export type ConfigurationField = "name" | "modelId" | "selections";

export type SaveResult =
  | { ok: true; configuration: SavedConfiguration }
  /** The form data is wrong. */
  | { ok: false; reason: "invalid"; errors: FieldErrors<ConfigurationField> }
  /** The configuration, or its car, does not exist or is not the user's. */
  | { ok: false; reason: "not-found" }
  /** The options don't fit the car, for example because the admin changed it. */
  | { ok: false; reason: "invalid-selection"; message: string };

function toSavedConfiguration(doc: Configuration): SavedConfiguration {
  return {
    id: doc._id.toHexString(),
    modelId: doc.modelId.toHexString(),
    name: doc.name,
    selections: toSelections(doc.selections),
    totalPrice: doc.totalPrice,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function checkUserId(userId: string) {
  // A missing id would match nothing, but this is always a bug in the caller.
  if (typeof userId !== "string" || userId.length === 0) {
    throw new Error("A configuration query needs the user id from the session");
  }
}

/** The car as customers see it, or `null` if it or its brand is hidden or gone. */
async function findConfigurableModel(db: Db, modelId: ObjectId): Promise<CatalogModel | null> {
  const { brands, models } = collections(db);
  const model = await models.findOne({ _id: modelId, published: true });
  if (!model) return null;
  const brand = await brands.findOne(
    { _id: model.brandId, published: true },
    { projection: { _id: 1 } },
  );
  return brand ? toCustomerModel(model) : null;
}

type Priced =
  | { ok: true; selections: Configuration["selections"]; totalPrice: number }
  | { ok: false; reason: "invalid-selection"; message: string };

/**
 * Works out the price on the server. The stored selections get one entry per category,
 * in the car's order, so "None" in an optional category is kept too.
 */
function priceSelections(model: CatalogModel, selections: Selections): Priced {
  try {
    const price = calculatePrice(model, selections);
    const chosen: Selections = Object.fromEntries(
      model.optionCategories.map((category) => [
        category.id,
        price.lines.filter((l) => l.category.id === category.id).map((l) => l.option.id),
      ]),
    );
    return { ok: true, selections: toStoredSelections(chosen), totalPrice: price.total };
  } catch (error) {
    if (error instanceof InvalidSelectionError) {
      return { ok: false, reason: "invalid-selection", message: error.message };
    }
    throw error;
  }
}

/** The user's configurations, last changed first. */
export async function listConfigurations(db: Db, userId: string): Promise<SavedConfiguration[]> {
  checkUserId(userId);
  const { configurations } = collections(db);
  const docs = await configurations.find({ userId }).sort({ updatedAt: -1, _id: -1 }).toArray();
  return docs.map(toSavedConfiguration);
}

/** One of the user's configurations, or `null` if it is not theirs or does not exist. */
export async function getConfiguration(
  db: Db,
  userId: string,
  id: string,
): Promise<SavedConfiguration | null> {
  checkUserId(userId);
  if (!isObjectIdHex(id)) return null;
  const { configurations } = collections(db);
  const doc = await configurations.findOne({ _id: new ObjectId(id), userId });
  return doc ? toSavedConfiguration(doc) : null;
}

/** Saves a new configuration for the user. `input` is checked here, so pass it as sent. */
export async function createConfiguration(
  db: Db,
  userId: string,
  input: unknown,
): Promise<SaveResult> {
  checkUserId(userId);
  const parsed = configurationInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, reason: "invalid", errors: fieldErrors(parsed.error) };
  }

  const modelId = new ObjectId(parsed.data.modelId);
  const model = await findConfigurableModel(db, modelId);
  if (!model) return { ok: false, reason: "not-found" };

  const priced = priceSelections(model, parsed.data.selections);
  if (!priced.ok) return priced;

  const now = new Date();
  const doc = configurationSchema.parse({
    _id: new ObjectId(),
    userId,
    modelId,
    name: parsed.data.name,
    selections: priced.selections,
    totalPrice: priced.totalPrice,
    createdAt: now,
    updatedAt: now,
  });

  await collections(db).configurations.insertOne(doc);
  return { ok: true, configuration: toSavedConfiguration(doc) };
}

/** Changes the name and options of one of the user's configurations. */
export async function updateConfiguration(
  db: Db,
  userId: string,
  id: string,
  input: unknown,
): Promise<SaveResult> {
  checkUserId(userId);
  if (!isObjectIdHex(id)) return { ok: false, reason: "not-found" };

  const parsed = configurationUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, reason: "invalid", errors: fieldErrors(parsed.error) };
  }

  const { configurations } = collections(db);
  const filter = { _id: new ObjectId(id), userId };
  const existing = await configurations.findOne(filter, { projection: { modelId: 1 } });
  if (!existing) return { ok: false, reason: "not-found" };

  const model = await findConfigurableModel(db, existing.modelId);
  if (!model) return { ok: false, reason: "not-found" };

  const priced = priceSelections(model, parsed.data.selections);
  if (!priced.ok) return priced;

  const updated = await configurations.findOneAndUpdate(
    filter,
    {
      $set: {
        name: parsed.data.name,
        selections: priced.selections,
        totalPrice: priced.totalPrice,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
  // Deleted in another tab between the two queries.
  if (!updated) return { ok: false, reason: "not-found" };
  return { ok: true, configuration: toSavedConfiguration(updated) };
}

/** Deletes one of the user's configurations. False if it is not theirs or does not exist. */
export async function deleteConfiguration(db: Db, userId: string, id: string): Promise<boolean> {
  checkUserId(userId);
  if (!isObjectIdHex(id)) return false;
  const { configurations } = collections(db);
  const result = await configurations.deleteOne({ _id: new ObjectId(id), userId });
  return result.deletedCount === 1;
}
