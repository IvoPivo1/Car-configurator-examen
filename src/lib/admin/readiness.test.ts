import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { AdminCar } from "@/lib/catalog-types";
import { testModel } from "@/lib/pricing/test-model";

import { isStandIn, missingPictures, pictureErrors, STAND_IN, whatIsMissing } from "./readiness";

const brand = { name: "Nordvik", published: true };

/** The test car, with a picture for every option that shows on the car. */
const ready: AdminCar = {
  ...testModel,
  published: false,
  optionCategories: testModel.optionCategories.map((category) => ({
    ...category,
    options: category.options.map((option) => ({ ...option, layer: "/layer.webp" })),
  })),
};

const texts = (car: AdminCar, b = brand) => whatIsMissing(b, car).map((item) => item.text);

describe("stand-in pictures", () => {
  it("exist in the public folder", () => {
    for (const src of Object.values(STAND_IN)) expect(existsSync(`public${src}`)).toBe(true);
  });

  it("are recognised, and other pictures aren't", () => {
    expect(isStandIn(STAND_IN.exterior)).toBe(true);
    expect(isStandIn("/ext.svg")).toBe(false);
  });

  it("are listed as missing pictures", () => {
    expect(missingPictures(ready.images)).toEqual([]);
    expect(
      missingPictures({
        main: { src: STAND_IN.main, alt: "Drawing" },
        exterior: "/ext.svg",
        interior: STAND_IN.interior,
      }),
    ).toEqual(["interior", "main"]);
  });
});

describe("pictureErrors", () => {
  const none = { hasPicture: [], mainAlt: "", published: false };

  it("lets a hidden car be saved without pictures", () => {
    expect(pictureErrors(none)).toEqual({});
  });

  it("asks for the missing pictures before the car is shown", () => {
    const message = "Add this picture before you show the car to customers.";
    expect(pictureErrors({ ...none, hasPicture: ["exterior"], published: true })).toEqual({
      interior: message,
      main: message,
    });
  });

  it("asks for a description as soon as there is a picture in the car list", () => {
    expect(pictureErrors({ ...none, hasPicture: ["main"] })).toEqual({
      mainAlt: "Describe the picture",
    });
    expect(pictureErrors({ ...none, hasPicture: ["main"], mainAlt: "Red car" })).toEqual({});
  });
});

describe("whatIsMissing", () => {
  it("is empty for a finished car", () => {
    expect(whatIsMissing(brand, ready)).toEqual([]);
  });

  it("requires every picture before the car can be shown", () => {
    const car = { ...ready, images: { ...ready.images, exterior: STAND_IN.exterior } };
    expect(whatIsMissing(brand, car)).toEqual([
      { text: "Add the outside picture.", page: "details", required: true },
    ]);
  });

  it("says when there is nothing to choose, but not once per empty category", () => {
    const empty = ready.optionCategories.map((c) => ({ ...c, options: [] }));
    expect(texts({ ...ready, optionCategories: [] })).toEqual([
      "Customers can't change anything yet. Add options.",
    ]);
    expect(texts({ ...ready, optionCategories: empty })).toEqual([
      "Customers can't change anything yet. Add options.",
    ]);
  });

  it("names the categories customers won't see because they are empty", () => {
    const [colour, ...rest] = ready.optionCategories;
    expect(texts({ ...ready, optionCategories: [{ ...colour!, options: [] }, ...rest] })).toEqual([
      "Colour has no options, so customers don't see it.",
    ]);
  });

  it("counts options without a picture only where the car picture should change", () => {
    // The test car has no pictures. The base picture already shows White, which is chosen from the
    // start, and extras don't change the picture.
    expect(texts({ ...ready, optionCategories: testModel.optionCategories })).toEqual([
      "1 option in Colour has no picture, so the car looks the same when it is chosen.",
      "1 option in Wheels has no picture, so the car looks the same when it is chosen.",
    ]);
    const [colour] = testModel.optionCategories;
    const blue = { ...colour!.options[1]!, id: "blue", name: "Blue" };
    expect(
      texts({
        ...ready,
        optionCategories: [{ ...colour!, options: [...colour!.options, blue] }],
      }),
    ).toEqual([
      "2 options in Colour have no picture, so the car looks the same when they are chosen.",
    ]);
  });

  it("points out a price of 0 and a hidden brand", () => {
    expect(texts({ ...ready, basePrice: 0 })).toEqual(["The car costs 0 kr."]);
    expect(whatIsMissing({ ...brand, published: false }, ready)).toEqual([
      {
        text: "Nordvik is hidden, so its cars are hidden too. Show the brand.",
        page: "brand",
        required: false,
      },
    ]);
  });
});
