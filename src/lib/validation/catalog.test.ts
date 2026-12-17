import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import {
  brandInputSchema,
  modelInputSchema,
  modelSchema,
  optionCategoryInputSchema,
  themeSchema,
  type ModelInput,
} from "./catalog";

const theme = {
  primary: "#2F5D50",
  onPrimary: "#FFFFFF",
  accent: "#C8D9D2",
  onAccent: "#0A0A0B",
  background: "#FFFFFF",
  text: "#0A0A0B",
};

const brand = {
  slug: "nordvik",
  name: "Nordvik",
  logo: { src: "/brands/nordvik/logo.svg", alt: "Nordvik logo" },
  theme,
  published: true,
};

const paint = {
  name: "Paint",
  selection: "single" as const,
  required: true,
  order: 1,
  view: "exterior" as const,
  options: [
    { name: "Arctic White", price: 0, isDefault: true, order: 1, colour: "#EDEDE8" },
    { name: "Fjord Green", price: 12000, order: 2, colour: "#2F5D50" },
  ],
};

const model: ModelInput = {
  slug: "fjord",
  name: "Fjord",
  basePrice: 389900,
  images: {
    main: { src: "/cars/fjord/main.webp", alt: "Nordvik Fjord seen from the side" },
    exterior: "/cars/fjord/exterior/base.webp",
    interior: "/cars/fjord/interior/base.webp",
  },
  optionCategories: [paint],
};

describe("themeSchema", () => {
  it("accepts an accessible theme", () => {
    expect(themeSchema.safeParse(theme).success).toBe(true);
  });

  it("rejects colours that are not 6-digit hex", () => {
    const r = themeSchema.safeParse({ ...theme, primary: "#2F5" });
    expect(r.success).toBe(false);
  });

  it("rejects text colours below 4.5:1 contrast", () => {
    const r = themeSchema.safeParse({ ...theme, onPrimary: "#3A6B5D" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]).toMatchObject({ path: ["onPrimary"] });
  });

  it("requires the text-contrast colours", () => {
    const rest: Partial<typeof theme> = { ...theme };
    delete rest.onPrimary;
    expect(themeSchema.safeParse(rest).success).toBe(false);
  });
});

describe("brandInputSchema", () => {
  it("accepts a valid brand and fills defaults", () => {
    const parsed = brandInputSchema.parse({ ...brand, published: undefined });
    expect(parsed.published).toBe(false);
    expect(parsed.description).toBe("");
  });

  it("rejects a bad slug and an empty logo alt", () => {
    expect(brandInputSchema.safeParse({ ...brand, slug: "Nord Vik" }).success).toBe(false);
    expect(brandInputSchema.safeParse({ ...brand, logo: { src: "/l.svg", alt: "" } }).success).toBe(
      false,
    );
  });
});

describe("optionCategoryInputSchema", () => {
  it("needs exactly one default in a required single-choice category", () => {
    const none = { ...paint, options: paint.options.map((o) => ({ ...o, isDefault: false })) };
    const two = { ...paint, options: paint.options.map((o) => ({ ...o, isDefault: true })) };
    expect(optionCategoryInputSchema.safeParse(none).success).toBe(false);
    expect(optionCategoryInputSchema.safeParse(two).success).toBe(false);
  });

  it("allows a required category with no options yet", () => {
    expect(optionCategoryInputSchema.safeParse({ ...paint, options: [] }).success).toBe(true);
  });

  it("allows no defaults in a multiple-choice category", () => {
    const extras = {
      ...paint,
      name: "Extras",
      selection: "multiple" as const,
      required: false,
      options: paint.options.map((o) => ({ ...o, isDefault: false })),
    };
    expect(optionCategoryInputSchema.safeParse(extras).success).toBe(true);
  });

  it("rejects duplicate option names (case-insensitive)", () => {
    const dup = {
      ...paint,
      options: [...paint.options, { name: "fjord green", price: 0, order: 3 }],
    };
    expect(optionCategoryInputSchema.safeParse(dup).success).toBe(false);
  });

  it("rejects negative and fractional prices", () => {
    const neg = { ...paint, options: [{ ...paint.options[0], price: -1 }] };
    const frac = { ...paint, options: [{ ...paint.options[0], price: 9.5 }] };
    expect(optionCategoryInputSchema.safeParse(neg).success).toBe(false);
    expect(optionCategoryInputSchema.safeParse(frac).success).toBe(false);
  });
});

describe("modelInputSchema", () => {
  it("accepts a valid model", () => {
    expect(modelInputSchema.safeParse(model).success).toBe(true);
  });

  it("rejects duplicate category names", () => {
    const r = modelInputSchema.safeParse({ ...model, optionCategories: [paint, paint] });
    expect(r.success).toBe(false);
  });

  it("rejects image paths that are not under /public or https", () => {
    const r = modelInputSchema.safeParse({
      ...model,
      images: { ...model.images, exterior: "cars/base.webp" },
    });
    expect(r.success).toBe(false);
  });
});

describe("modelSchema", () => {
  it("accepts a stored document with ObjectIds", () => {
    const now = new Date();
    const doc = {
      ...modelInputSchema.parse(model),
      _id: new ObjectId(),
      brandId: new ObjectId(),
      optionCategories: [
        {
          ...optionCategoryInputSchema.parse(paint),
          _id: new ObjectId(),
          options: optionCategoryInputSchema
            .parse(paint)
            .options.map((o) => ({ ...o, _id: new ObjectId() })),
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    expect(modelSchema.safeParse(doc).success).toBe(true);
    expect(modelSchema.safeParse({ ...doc, brandId: "not-an-id" }).success).toBe(false);
  });
});
