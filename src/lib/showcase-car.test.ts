import { describe, expect, it } from "vitest";

import type { CatalogModel } from "./catalog-types";
import { pickShowcaseCar } from "./showcase-car";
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
