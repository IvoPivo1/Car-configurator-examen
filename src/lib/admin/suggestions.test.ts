import { describe, expect, it } from "vitest";

import { optionCategoryInputSchema } from "@/lib/validation/catalog";

import {
  categorySuggestions,
  findSuggestion,
  unusedCategorySuggestions,
  unusedOptionSuggestions,
} from "./suggestions";

const names = (list: { name: string }[]) => list.map((item) => item.name);

describe("categorySuggestions", () => {
  it.each(categorySuggestions)("$name follows the catalogue rules", (suggestion) => {
    const { name, selection, required, view, options } = suggestion;
    // The schema refuses names that are used twice, bad colours and names that are too long.
    const result = optionCategoryInputSchema.safeParse({
      name,
      selection,
      required,
      view,
      order: 0,
      options: options.map((option, order) => ({
        ...option,
        price: 0,
        order,
        isDefault: required && order === 0,
      })),
    });
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it("never requires a choice where customers can choose several", () => {
    for (const s of categorySuggestions) {
      if (s.selection === "multiple") expect(s.required).toBe(false);
    }
  });

  it("uses every name and other name once", () => {
    const all = categorySuggestions
      .flatMap((s) => [s.name, ...(s.aliases ?? [])])
      .map((name) => name.toLowerCase());
    expect(new Set(all).size).toBe(all.length);
  });

  it("starts a new car with Colour, Wheels, Interior and Extras", () => {
    expect(names(categorySuggestions.filter((s) => s.starter))).toEqual([
      "Colour",
      "Wheels",
      "Interior",
      "Extras",
    ]);
  });

  it("never suggests a price", () => {
    for (const option of categorySuggestions.flatMap((s) => s.options)) {
      expect(option).not.toHaveProperty("price");
    }
  });
});

describe("findSuggestion", () => {
  it("finds a category by its name or another word for it", () => {
    expect(findSuggestion("Colour")?.name).toBe("Colour");
    expect(findSuggestion(" paint ")?.name).toBe("Colour");
    expect(findSuggestion("RIMS")?.name).toBe("Wheels");
    expect(findSuggestion("Something else")).toBeUndefined();
  });
});

describe("unusedCategorySuggestions", () => {
  it("leaves out what the car already has, also under another name", () => {
    const left = names(unusedCategorySuggestions([{ name: "Rims" }, { name: "colour" }]));
    expect(left).not.toContain("Wheels");
    expect(left).not.toContain("Colour");
    expect(left).toContain("Interior");
  });
});

describe("unusedOptionSuggestions", () => {
  it("leaves out options the category already has", () => {
    const all = names(unusedOptionSuggestions({ name: "Extras", options: [] }));
    expect(all).toContain("Tow bar");
    const left = names(unusedOptionSuggestions({ name: "Extras", options: [{ name: "tow BAR" }] }));
    expect(left).toEqual(all.filter((name) => name !== "Tow bar"));
  });

  it("has nothing to suggest for a category the admin made up", () => {
    expect(unusedOptionSuggestions({ name: "Racing stripes", options: [] })).toEqual([]);
  });
});
