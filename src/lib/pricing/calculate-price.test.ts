import { describe, expect, it } from "vitest";

import { calculatePrice, InvalidSelectionError } from "./calculate-price";
import { testModel } from "./test-model";

const base = { colour: ["white"], wheels: [], extras: [] };

describe("calculatePrice", () => {
  it("is the base price when only free options are chosen", () => {
    expect(calculatePrice(testModel, base)).toEqual({
      base: 400_000,
      lines: [expect.anything()],
      total: 400_000,
    });
  });

  it("adds the price of each category", () => {
    const price = calculatePrice(testModel, { ...base, colour: ["grey"], wheels: ["sport"] });
    expect(price.total).toBe(400_000 + 9_500 + 12_000);
    expect(price.lines.map((l) => l.option.name)).toEqual(["Grey", "Sport"]);
  });

  it("adds every chosen extra, in list order", () => {
    const price = calculatePrice(testModel, { ...base, extras: ["roof", "tow"] });
    expect(price.total).toBe(400_000 + 9_900 + 14_000);
    expect(price.lines.map((l) => l.option.name)).toEqual(["White", "Tow bar", "Roof"]);
  });

  it("rejects an option that does not exist", () => {
    expect(() => calculatePrice(testModel, { ...base, extras: ["gold"] })).toThrow(
      InvalidSelectionError,
    );
  });

  it("rejects an option from another category", () => {
    expect(() => calculatePrice(testModel, { ...base, wheels: ["tow"] })).toThrow(
      InvalidSelectionError,
    );
  });

  it("rejects a category that does not exist", () => {
    expect(() => calculatePrice(testModel, { ...base, seats: [] })).toThrow(InvalidSelectionError);
  });

  it("rejects two options in a single-choice category", () => {
    expect(() => calculatePrice(testModel, { ...base, colour: ["white", "grey"] })).toThrow(
      InvalidSelectionError,
    );
  });

  it("rejects nothing chosen in a required category", () => {
    expect(() => calculatePrice(testModel, { ...base, colour: [] })).toThrow(InvalidSelectionError);
  });
});
