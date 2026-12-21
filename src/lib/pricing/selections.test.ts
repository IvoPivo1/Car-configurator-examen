import { describe, expect, it } from "vitest";

import {
  defaultSelections,
  hasLostChoices,
  resolveSelections,
  selectOption,
  toggleOption,
} from "./selections";
import { testModel } from "./test-model";

const [colour, wheels, extras] = testModel.optionCategories;

describe("defaultSelections", () => {
  it("chooses the default options", () => {
    expect(defaultSelections(testModel)).toEqual({
      colour: ["white"],
      wheels: [],
      extras: ["roof"],
    });
  });
});

describe("resolveSelections", () => {
  it("uses the defaults when nothing is saved", () => {
    expect(resolveSelections(testModel)).toEqual(defaultSelections(testModel));
  });

  it("keeps saved choices", () => {
    const saved = { colour: ["grey"], wheels: ["sport"], extras: [] };
    expect(resolveSelections(testModel, saved)).toEqual(saved);
  });

  it("drops options that were deleted and falls back to the default", () => {
    expect(
      resolveSelections(testModel, { colour: ["gone"], wheels: ["gone"], extras: ["gone", "tow"] }),
    ).toEqual({
      colour: ["white"],
      wheels: [],
      extras: ["tow"],
    });
  });

  it("keeps only one option in a single-choice category", () => {
    expect(resolveSelections(testModel, { colour: ["grey", "white"] }).colour).toEqual(["grey"]);
  });
});

describe("hasLostChoices", () => {
  it("is false when every saved choice still exists", () => {
    expect(hasLostChoices(testModel, { colour: ["grey"], wheels: [], extras: ["tow"] })).toBe(
      false,
    );
  });

  it("is false for a category added after saving", () => {
    expect(hasLostChoices(testModel, { colour: ["grey"] })).toBe(false);
  });

  it("is true when an option or a whole category is gone", () => {
    expect(hasLostChoices(testModel, { colour: ["gone"] })).toBe(true);
    expect(hasLostChoices(testModel, { extras: ["tow", "gone"] })).toBe(true);
    expect(hasLostChoices(testModel, { seats: ["leather"] })).toBe(true);
  });
});

describe("selectOption", () => {
  it("replaces the choice", () => {
    expect(selectOption({ colour: ["white"] }, colour, "grey")).toEqual({ colour: ["grey"] });
  });

  it("allows None only when the category is optional", () => {
    expect(selectOption({ wheels: ["sport"] }, wheels, null)).toEqual({ wheels: [] });
    expect(selectOption({ colour: ["white"] }, colour, null)).toEqual({ colour: ["white"] });
  });
});

describe("toggleOption", () => {
  it("adds and removes an option, in list order", () => {
    const added = toggleOption({ extras: ["roof"] }, extras, "tow");
    expect(added).toEqual({ extras: ["tow", "roof"] });
    expect(toggleOption(added, extras, "roof")).toEqual({ extras: ["tow"] });
  });
});
