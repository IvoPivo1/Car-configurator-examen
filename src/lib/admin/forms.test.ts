import { describe, expect, it } from "vitest";

import { categoryFormSchema, formValues, optionFormSchema } from "./forms";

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

  it("ignores file fields", () => {
    const data = new FormData();
    data.append("name", "Blue");
    data.append("layer", new Blob(["x"]), "car.png");
    expect(formValues(data)).toEqual({ name: "Blue" });
  });
});
