import { describe, expect, it } from "vitest";

import type { CatalogModel, CatalogOption } from "./catalog-types";
import { interiorChoice, lightest, nearestColour, pickShowcaseCar } from "./showcase-car";
import { testModel } from "./pricing/test-model";

/** The test car with `count` colours that have a picture. */
function car(slug: string, count: number): { model: CatalogModel } {
  const [colour, ...rest] = testModel.optionCategories;
  const options = Array.from({ length: count }, (_, i) => ({
    ...colour.options[0],
    id: `${slug}-${i}`,
    colour: "#112233",
    layer: `/${i}.webp`,
  }));
  return {
    model: {
      ...testModel,
      slug,
      optionCategories: [{ ...colour, options: [...options, colour.options[1]] }, ...rest],
    },
  };
}

describe("pickShowcaseCar", () => {
  it("picks the car with the most colours and leaves out options without a picture", () => {
    const showcase = pickShowcaseCar([car("two", 2), car("four", 4), car("three", 3)]);
    expect(showcase?.model.slug).toBe("four");
    expect(showcase?.category.options).toHaveLength(4);
  });

  it("is null when there is nothing to choose between", () => {
    expect(pickShowcaseCar([])).toBeNull();
    expect(pickShowcaseCar([{ model: testModel }, car("one", 1)])).toBeNull();
  });
});

/** Options with these sample colours and a picture each. */
const samples = (...colours: string[]) =>
  colours.map((colour) => ({
    ...testModel.optionCategories[0].options[0],
    id: colour,
    colour,
    layer: `/${colour.slice(1)}.webp`,
  }));

describe("interiorChoice", () => {
  const [category] = testModel.optionCategories;
  const model = (options: CatalogOption[], view: "interior" | "exterior") => ({
    ...testModel,
    optionCategories: [{ ...category, selection: "single" as const, view, options }],
  });

  it("finds the interior and leaves out options without a picture", () => {
    const [black, white] = samples("#111111", "#eeeeee");
    const plain = { ...black, id: "plain", layer: undefined };
    const found = interiorChoice(model([black, plain, white], "interior"));
    expect(found?.options.map((o) => o.id)).toEqual(["#111111", "#eeeeee"]);
  });

  it("is null without an interior that can be changed", () => {
    expect(interiorChoice(model(samples("#111111", "#eeeeee"), "exterior"))).toBeNull();
    expect(interiorChoice(model(samples("#111111"), "interior"))).toBeNull();
  });
});

describe("the choices shown first", () => {
  const options = samples("#eceee9", "#4b4e55", "#2f5d50", "#1c2a4a", "#cdb891");

  it("finds the colour closest to another one", () => {
    expect(nearestColour(options, "#1d355e").colour).toBe("#1c2a4a");
    expect(nearestColour(options, "#ffffff").colour).toBe("#eceee9");
  });

  it("finds the lightest colour", () => {
    expect(lightest(options).colour).toBe("#eceee9");
  });
});
