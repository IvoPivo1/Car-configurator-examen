import { randomUUID } from "node:crypto";

import { ObjectId, type Db, type MongoClient } from "mongodb";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { Brand, Model } from "@/lib/validation/catalog";

import { collections } from "./collections";
import {
  createConfiguration,
  deleteConfiguration,
  getConfiguration,
  listConfigurations,
  updateConfiguration,
  type SavedConfiguration,
} from "./configurations";
import { ensureIndexes } from "./indexes";
import { createMongoClient } from "./mongo";

/*
 * Runs against a real MongoDB, in a database of its own that is dropped afterwards.
 * Skipped unless MONGODB_TEST_URI is set, so it never touches the real database.
 * CI sets it to its MongoDB service. Locally, see CONTRIBUTING.md.
 */
const uri = process.env.MONGODB_TEST_URI;

const hex = (id: ObjectId) => id.toHexString();

const now = new Date();
const brandId = new ObjectId();
const modelId = new ObjectId();
const hiddenModelId = new ObjectId();
const colourId = new ObjectId();
const wheelsId = new ObjectId();
const extrasId = new ObjectId();
const emptyId = new ObjectId();
const whiteId = new ObjectId();
const greyId = new ObjectId();
const sportId = new ObjectId();
const towId = new ObjectId();
const roofId = new ObjectId();

const brand: Brand = {
  _id: brandId,
  slug: "nordvik",
  name: "Nordvik",
  description: "",
  logo: { src: "/logo.svg", alt: "Nordvik" },
  theme: {
    primary: "#2F5D50",
    onPrimary: "#FFFFFF",
    accent: "#E8E2D6",
    onAccent: "#1A1A1A",
    background: "#FFFFFF",
    text: "#1A1A1A",
  },
  published: true,
  createdAt: now,
  updatedAt: now,
};

const model: Model = {
  _id: modelId,
  brandId,
  slug: "fjord",
  name: "Fjord",
  tagline: "",
  basePrice: 400_000,
  specs: {},
  images: {
    main: { src: "/main.svg", alt: "Fjord" },
    exterior: "/ext.svg",
    interior: "/int.svg",
  },
  published: true,
  optionCategories: [
    {
      _id: colourId,
      name: "Colour",
      selection: "single",
      required: true,
      order: 1,
      view: "exterior",
      options: [
        { _id: whiteId, name: "White", detail: "", price: 0, isDefault: true, order: 1 },
        { _id: greyId, name: "Grey", detail: "", price: 9_500, isDefault: false, order: 2 },
      ],
    },
    {
      _id: wheelsId,
      name: "Wheels",
      selection: "single",
      required: false,
      order: 2,
      view: "exterior",
      options: [
        { _id: sportId, name: "Sport", detail: "", price: 12_000, isDefault: true, order: 1 },
      ],
    },
    {
      _id: extrasId,
      name: "Extras",
      selection: "multiple",
      required: false,
      order: 3,
      view: "none",
      options: [
        { _id: towId, name: "Tow bar", detail: "", price: 9_900, isDefault: false, order: 1 },
        { _id: roofId, name: "Roof", detail: "", price: 14_000, isDefault: false, order: 2 },
      ],
    },
    // Just added by the admin: customers don't see it yet.
    {
      _id: emptyId,
      name: "Seats",
      selection: "single",
      required: false,
      order: 4,
      view: "interior",
      options: [],
    },
  ],
  createdAt: now,
  updatedAt: now,
};

const alice = "user-alice";
const bob = "user-bob";

const input = (overrides: Record<string, unknown> = {}) => ({
  name: "Winter",
  modelId: hex(modelId),
  selections: {
    [hex(colourId)]: [hex(greyId)],
    [hex(wheelsId)]: [hex(sportId)],
    [hex(extrasId)]: [hex(roofId), hex(towId)],
  },
  ...overrides,
});

describe.skipIf(!uri)("saved configurations in MongoDB", () => {
  let client: MongoClient;
  let db: Db;

  /** Saves a configuration and fails the test if it can't. */
  async function create(userId: string, data = input()): Promise<SavedConfiguration> {
    const result = await createConfiguration(db, userId, data);
    if (!result.ok) throw new Error(`Could not save: ${JSON.stringify(result)}`);
    return result.configuration;
  }

  beforeAll(async () => {
    client = createMongoClient(uri!);
    await client.connect();
    db = client.db(`configauto-test-${randomUUID().slice(0, 8)}`);
    await ensureIndexes(db);
    const { brands, models } = collections(db);
    await brands.insertOne(brand);
    await models.insertMany([
      model,
      { ...model, _id: hiddenModelId, slug: "hidden", published: false },
    ]);
  });

  afterAll(async () => {
    await db?.dropDatabase();
    await client?.close();
  });

  beforeEach(async () => {
    await collections(db).configurations.deleteMany({});
  });

  describe("createConfiguration", () => {
    it("saves the name, the options and the price worked out on the server", async () => {
      const saved = await create(alice);
      expect(saved.name).toBe("Winter");
      expect(saved.modelId).toBe(hex(modelId));
      expect(saved.totalPrice).toBe(400_000 + 9_500 + 12_000 + 9_900 + 14_000);
      // Options are kept in the car's order, with one entry per category.
      expect(saved.selections).toEqual({
        [hex(colourId)]: [hex(greyId)],
        [hex(wheelsId)]: [hex(sportId)],
        [hex(extrasId)]: [hex(towId), hex(roofId)],
      });

      const stored = await collections(db).configurations.findOne({ _id: new ObjectId(saved.id) });
      expect(stored?.userId).toBe(alice);
      expect(stored?.modelId).toEqual(modelId);
    });

    it("remembers None in an optional category", async () => {
      const saved = await create(alice, input({ selections: { [hex(colourId)]: [hex(whiteId)] } }));
      expect(saved.selections[hex(wheelsId)]).toEqual([]);
      expect(saved.totalPrice).toBe(400_000);
    });

    it("refuses a price or user id sent from the browser", async () => {
      const withPrice = await createConfiguration(db, alice, { ...input(), totalPrice: 1 });
      const withUser = await createConfiguration(db, alice, { ...input(), userId: bob });
      expect(withPrice).toMatchObject({ ok: false, reason: "invalid" });
      expect(withUser).toMatchObject({ ok: false, reason: "invalid" });
      expect(await collections(db).configurations.countDocuments()).toBe(0);
    });

    it("reports a missing name on its field", async () => {
      expect(await createConfiguration(db, alice, input({ name: " " }))).toEqual({
        ok: false,
        reason: "invalid",
        errors: { name: "Give the configuration a name." },
      });
    });

    it("refuses options that don't fit the car", async () => {
      const twoColours = input({ selections: { [hex(colourId)]: [hex(whiteId), hex(greyId)] } });
      const unknownOption = input({ selections: { [hex(colourId)]: [hex(new ObjectId())] } });
      const emptyCategory = input({
        selections: { [hex(colourId)]: [hex(whiteId)], [hex(emptyId)]: [] },
      });
      for (const data of [twoColours, unknownOption, emptyCategory]) {
        expect(await createConfiguration(db, alice, data)).toMatchObject({
          ok: false,
          reason: "invalid-selection",
        });
      }
    });

    it("refuses a car that does not exist or is hidden", async () => {
      for (const id of [new ObjectId(), hiddenModelId]) {
        expect(await createConfiguration(db, alice, input({ modelId: hex(id) }))).toEqual({
          ok: false,
          reason: "not-found",
        });
      }
    });

    it("needs a user id", async () => {
      await expect(createConfiguration(db, "", input())).rejects.toThrow(/user id/);
    });
  });

  describe("listConfigurations and getConfiguration", () => {
    it("list only the user's own configurations, last changed first", async () => {
      const first = await create(alice, input({ name: "First" }));
      const second = await create(alice, input({ name: "Second" }));
      await create(bob, input({ name: "Bob's" }));

      expect((await listConfigurations(db, alice)).map((c) => c.id)).toEqual([second.id, first.id]);
      expect((await listConfigurations(db, bob)).map((c) => c.name)).toEqual(["Bob's"]);
    });

    it("return one configuration to its owner", async () => {
      const saved = await create(alice);
      expect(await getConfiguration(db, alice, saved.id)).toEqual(saved);
    });

    it("treat ids that are not MongoDB ids as not found", async () => {
      expect(await getConfiguration(db, alice, "not-an-id")).toBeNull();
      expect(await getConfiguration(db, alice, "123456789012")).toBeNull();
    });
  });

  describe("another user's configuration", () => {
    it("can't be read", async () => {
      const saved = await create(alice);
      expect(await getConfiguration(db, bob, saved.id)).toBeNull();
    });

    it("can't be changed, and is reported as not found", async () => {
      const saved = await create(alice);
      const result = await updateConfiguration(db, bob, saved.id, {
        name: "Taken",
        selections: { [hex(colourId)]: [hex(whiteId)] },
      });
      expect(result).toEqual({ ok: false, reason: "not-found" });
      expect(await getConfiguration(db, alice, saved.id)).toEqual(saved);
    });

    it("can't be deleted", async () => {
      const saved = await create(alice);
      expect(await deleteConfiguration(db, bob, saved.id)).toBe(false);
      expect(await getConfiguration(db, alice, saved.id)).toEqual(saved);
    });
  });

  describe("updateConfiguration", () => {
    it("changes the name and options and works out the price again", async () => {
      const saved = await create(alice);
      const result = await updateConfiguration(db, alice, saved.id, {
        name: "Summer",
        selections: { [hex(colourId)]: [hex(whiteId)], [hex(extrasId)]: [hex(towId)] },
      });
      expect(result).toMatchObject({
        ok: true,
        configuration: { id: saved.id, name: "Summer", totalPrice: 400_000 + 9_900 },
      });
      if (!result.ok) return;
      expect(result.configuration.createdAt).toEqual(saved.createdAt);
      expect(result.configuration.updatedAt.getTime()).toBeGreaterThanOrEqual(
        saved.updatedAt.getTime(),
      );
    });

    it("does not let the car be changed", async () => {
      const saved = await create(alice);
      const result = await updateConfiguration(db, alice, saved.id, {
        ...input(),
        modelId: hex(hiddenModelId),
      });
      expect(result).toMatchObject({ ok: false, reason: "invalid" });
    });

    it("refuses options that don't fit the car", async () => {
      const saved = await create(alice);
      const result = await updateConfiguration(db, alice, saved.id, {
        name: "Bad",
        selections: { [hex(colourId)]: [] },
      });
      expect(result).toMatchObject({ ok: false, reason: "invalid-selection" });
      expect(await getConfiguration(db, alice, saved.id)).toEqual(saved);
    });

    it("reports an unknown id as not found", async () => {
      const data = { name: "X", selections: {} };
      expect(await updateConfiguration(db, alice, hex(new ObjectId()), data)).toEqual({
        ok: false,
        reason: "not-found",
      });
      expect(await updateConfiguration(db, alice, "nope", data)).toEqual({
        ok: false,
        reason: "not-found",
      });
    });
  });

  describe("deleteConfiguration", () => {
    it("deletes the user's own configuration once", async () => {
      const saved = await create(alice);
      expect(await deleteConfiguration(db, alice, saved.id)).toBe(true);
      expect(await getConfiguration(db, alice, saved.id)).toBeNull();
      expect(await deleteConfiguration(db, alice, saved.id)).toBe(false);
    });
  });
});
