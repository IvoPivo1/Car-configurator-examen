import path from "node:path";

import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import { buildModelDocument, imagePaths, loadSeedFiles, missingImages } from "./lib";

const DATA_DIR = path.join(__dirname, "data");
const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

describe("seed data", () => {
  const files = loadSeedFiles(DATA_DIR);

  it("has two brands with two models each", () => {
    expect(files.map((f) => f.brand.slug).sort()).toEqual(["aurelia", "nordvik"]);
    for (const file of files) expect(file.models).toHaveLength(2);
  });

  it("meets the content brief for every model", () => {
    for (const file of files) {
      for (const model of file.models) {
        const count = (name: string) =>
          model.optionCategories.find((c) => c.name === name)?.options.length ?? 0;
        expect(count("Colour"), `${model.name} colours`).toBeGreaterThanOrEqual(4);
        expect(count("Colour"), `${model.name} colours`).toBeLessThanOrEqual(6);
        expect(count("Wheels"), `${model.name} wheels`).toBe(3);
        expect(count("Interior"), `${model.name} interiors`).toBeGreaterThanOrEqual(2);
        expect(count("Extras"), `${model.name} extras`).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("only points at images that exist", () => {
    for (const file of files) {
      expect(imagePaths(file).length).toBeGreaterThan(0);
      expect(missingImages(file, PUBLIC_DIR)).toEqual([]);
    }
  });
});

describe("buildModelDocument", () => {
  const [nordvik] = loadSeedFiles(DATA_DIR).filter((f) => f.brand.slug === "nordvik");
  const data = nordvik.models[0];
  const brandId = new ObjectId();

  it("creates new ids and timestamps for a new model", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const doc = buildModelDocument(data, brandId, null, now);
    expect(doc.brandId).toBe(brandId);
    expect(doc.createdAt).toBe(now);
    expect(doc.optionCategories.every((c) => c._id instanceof ObjectId)).toBe(true);
  });

  it("keeps existing category and option ids on a re-seed", () => {
    const first = buildModelDocument(data, brandId, null, new Date("2026-12-01"));
    const later = new Date("2026-12-09");
    const second = buildModelDocument(data, brandId, first, later);

    expect(second._id).toBe(first._id);
    expect(second.createdAt).toEqual(first.createdAt);
    expect(second.updatedAt).toBe(later);
    expect(second.optionCategories.map((c) => c._id)).toEqual(
      first.optionCategories.map((c) => c._id),
    );
    expect(second.optionCategories[0].options.map((o) => o._id)).toEqual(
      first.optionCategories[0].options.map((o) => o._id),
    );
  });

  it("gives a renamed option a new id", () => {
    const first = buildModelDocument(data, brandId, null, new Date());
    const renamed = structuredClone(data);
    renamed.optionCategories[0].options[0].name = "Polar White";
    const second = buildModelDocument(renamed, brandId, first, new Date());
    expect(second.optionCategories[0].options[0]._id).not.toEqual(
      first.optionCategories[0].options[0]._id,
    );
    expect(second.optionCategories[0].options[1]._id).toEqual(
      first.optionCategories[0].options[1]._id,
    );
  });
});
