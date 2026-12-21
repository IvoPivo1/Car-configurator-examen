import { describe, expect, it } from "vitest";

import {
  brandFormSchema,
  carFormSchema,
  categoryFormSchema,
  formValues,
  optionFormSchema,
} from "./forms";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.append(key, value);
  return formValues(data);
}

describe("categoryFormSchema", () => {
  it("reads a ticked checkbox as true and a missing one as false", () => {
    const base = { name: " Wheels ", selection: "single", view: "exterior", position: "2" };
    expect(categoryFormSchema.parse(form({ ...base, required: "on" }))).toEqual({
      name: "Wheels",
      selection: "single",
      required: true,
      view: "exterior",
      position: 2,
    });
    expect(categoryFormSchema.parse(form(base)).required).toBe(false);
  });

  it("rejects unknown choices and an empty name", () => {
    const result = categoryFormSchema.safeParse(
      form({ name: " ", selection: "some", view: "exterior", position: "1" }),
    );
    expect(result.success).toBe(false);
  });
});

describe("optionFormSchema", () => {
  const base = { name: "Blue", detail: "", price: "9000", colour: "", position: "1" };

  it("turns the text fields into values", () => {
    expect(optionFormSchema.parse(form({ ...base, colour: "#2f5d50", isDefault: "on" }))).toEqual({
      name: "Blue",
      detail: "",
      price: 9000,
      colour: "#2F5D50",
      isDefault: true,
      position: 1,
    });
  });

  it("leaves out an empty colour", () => {
    expect(optionFormSchema.parse(form(base)).colour).toBeUndefined();
  });

  it.each([
    ["-1", "The price can't be negative"],
    ["12.5", "Enter a price in whole kroner"],
    ["abc", "Enter a price in whole kroner"],
  ])("rejects the price %j", (price, message) => {
    const result = optionFormSchema.safeParse(form({ ...base, price }));
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(message);
  });

  it("rejects a colour that isn't a 6-digit hex code", () => {
    expect(optionFormSchema.safeParse(form({ ...base, colour: "green" })).success).toBe(false);
  });

  it("rejects an empty price instead of reading it as 0", () => {
    expect(optionFormSchema.safeParse(form({ ...base, price: "" })).success).toBe(false);
  });

  it("ignores file fields", () => {
    const data = new FormData();
    data.append("name", "Blue");
    data.append("layer", new Blob(["x"]), "car.png");
    expect(formValues(data)).toEqual({ name: "Blue" });
  });
});

describe("carFormSchema", () => {
  const base = {
    name: "Fjord GT",
    brand: "nordvik",
    tagline: "",
    slug: "fjord-gt",
    basePrice: "549900",
    range: "",
    acceleration: " 4.2 s ",
    power: "",
    seats: "",
    mainAlt: "Green Fjord GT from the side",
  };

  it("turns the text fields into values and leaves out empty specs", () => {
    expect(carFormSchema.parse(form({ ...base, published: "on" }))).toEqual({
      name: "Fjord GT",
      brand: "nordvik",
      tagline: "",
      slug: "fjord-gt",
      basePrice: 549_900,
      range: undefined,
      acceleration: "4.2 s",
      power: undefined,
      seats: undefined,
      mainAlt: "Green Fjord GT from the side",
      published: true,
    });
  });

  it.each([
    ["slug", "Fjord GT"],
    ["slug", ""],
    ["basePrice", ""],
    ["seats", "12"],
    ["mainAlt", " "],
  ])("rejects %s %j", (field, value) => {
    const result = carFormSchema.safeParse(form({ ...base, [field]: value }));
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field]);
  });
});

describe("brandFormSchema", () => {
  const base = {
    name: "Nordvik",
    slug: "nordvik",
    description: "",
    primary: "#2f5d50",
    onPrimary: "#FFFFFF",
    accent: "#E8E2D6",
    onAccent: "#1A1A1A",
  };

  it("accepts colours with enough contrast, in capitals", () => {
    const brand = brandFormSchema.parse(form(base));
    expect(brand.primary).toBe("#2F5D50");
    expect(brand.published).toBe(false);
  });

  it.each([
    ["onPrimary", { onPrimary: "#6A8A80" }],
    ["onAccent", { onAccent: "#FFFFFF" }],
    // Light buttons disappear on the white page, even with dark text on them.
    ["primary", { primary: "#E8E2D6", onPrimary: "#1A1A1A" }],
  ])("reports too little contrast on %s", (field, colours) => {
    const result = brandFormSchema.safeParse(form({ ...base, ...colours }));
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field]);
    expect(result.error?.issues[0].message).toMatch(/contrast .*needs at least/);
  });

  it("reports a colour that isn't a hex code once, without a contrast error", () => {
    const result = brandFormSchema.safeParse(form({ ...base, primary: "green" }));
    expect(result.error?.issues).toHaveLength(1);
  });
});
