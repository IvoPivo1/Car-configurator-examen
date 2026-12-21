import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import {
  toAdminCar,
  toCatalogBrand,
  toCatalogModel,
  toCustomerModel,
  type ModelDocument,
} from "./catalog-mapping";

const brandId = new ObjectId();
const colourId = new ObjectId();
const wheelsId = new ObjectId();
const whiteId = new ObjectId();
const greyId = new ObjectId();
const sportId = new ObjectId();

const model: ModelDocument = {
  _id: new ObjectId(),
  brandId,
  slug: "fjord",
  name: "Fjord",
  tagline: "Electric SUV",
  basePrice: 400_000,
  specs: { range: "520 km" },
  images: {
    main: { src: "/cars/fjord.webp", alt: "Fjord" },
    exterior: "/cars/fjord-exterior.webp",
    interior: "/cars/fjord-interior.webp",
  },
  published: true,
  optionCategories: [
    {
      _id: wheelsId,
      name: "Wheels",
      selection: "single",
      required: false,
      order: 2,
      view: "exterior",
      options: [
        { _id: sportId, name: "Sport", detail: "", price: 12_000, isDefault: false, order: 0 },
      ],
    },
    {
      _id: colourId,
      name: "Colour",
      selection: "single",
      required: true,
      order: 1,
      view: "exterior",
      options: [
        { _id: greyId, name: "Grey", detail: "", price: 9_500, isDefault: false, order: 1 },
        { _id: whiteId, name: "White", detail: "", price: 0, isDefault: true, order: 0 },
      ],
    },
  ],
};

describe("toCatalogModel", () => {
  const result = toCatalogModel(model);

  it("uses the ObjectIds as string ids", () => {
    expect(result.id).toBe(model._id.toHexString());
    expect(result.optionCategories.map((c) => c.id)).toEqual([
      colourId.toHexString(),
      wheelsId.toHexString(),
    ]);
    expect(result.optionCategories[0].options.map((o) => o.id)).toEqual([
      whiteId.toHexString(),
      greyId.toHexString(),
    ]);
  });

  it("sorts categories and options by order", () => {
    expect(result.optionCategories.map((c) => c.name)).toEqual(["Colour", "Wheels"]);
    expect(result.optionCategories[0].options.map((o) => o.name)).toEqual(["White", "Grey"]);
  });

  it("leaves out database-only fields", () => {
    expect(result).not.toHaveProperty("_id");
    expect(result).not.toHaveProperty("brandId");
    expect(result).not.toHaveProperty("published");
    expect(result.optionCategories[0]).not.toHaveProperty("_id");
    expect(result.optionCategories[0].options[0]).not.toHaveProperty("_id");
  });

  it("returns plain data that survives a JSON round trip", () => {
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
  });
});

describe("toCustomerModel", () => {
  it("leaves out categories without options", () => {
    const extras = {
      _id: new ObjectId(),
      name: "Extras",
      selection: "multiple" as const,
      required: false,
      order: 3,
      view: "none" as const,
      options: [],
    };
    const result = toCustomerModel({
      ...model,
      optionCategories: [...model.optionCategories, extras],
    });
    expect(result.optionCategories.map((c) => c.name)).toEqual(["Colour", "Wheels"]);
  });
});

describe("toAdminCar", () => {
  it("keeps whether the car is published", () => {
    expect(toAdminCar({ ...model, published: false }).published).toBe(false);
  });
});

describe("toCatalogBrand", () => {
  it("copies only the public brand fields", () => {
    const theme = {
      primary: "#2F5D50",
      onPrimary: "#FFFFFF",
      accent: "#E8E2D6",
      onAccent: "#1A1A1A",
      background: "#FFFFFF",
      text: "#1A1A1A",
    };
    const brand = toCatalogBrand({
      _id: brandId,
      slug: "nordvik",
      name: "Nordvik",
      description: "",
      logo: { src: "/logo.svg", alt: "Nordvik" },
      theme,
      published: true,
    });
    expect(brand).toEqual({
      slug: "nordvik",
      name: "Nordvik",
      description: "",
      logo: { src: "/logo.svg", alt: "Nordvik" },
      theme,
    });
  });
});
