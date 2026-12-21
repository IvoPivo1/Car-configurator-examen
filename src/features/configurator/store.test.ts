import { describe, expect, it } from "vitest";

import { calculatePrice } from "@/lib/pricing/calculate-price";
import { testModel } from "@/lib/pricing/test-model";

import { createConfiguratorStore } from "./store";

describe("configurator store", () => {
  it("starts with the default options", () => {
    const store = createConfiguratorStore(testModel);
    expect(store.getState().selections).toEqual({
      colour: ["white"],
      wheels: [],
      extras: ["roof"],
    });
  });

  it("starts with a saved configuration when one is given", () => {
    const store = createConfiguratorStore(testModel, { colour: ["grey"], extras: [] });
    expect(store.getState().selections.colour).toEqual(["grey"]);
  });

  it("changes the choice and the price", () => {
    const store = createConfiguratorStore(testModel);
    store.getState().select("colour", "grey");
    store.getState().toggle("extras", "tow");
    const { selections } = store.getState();
    expect(selections).toEqual({ colour: ["grey"], wheels: [], extras: ["tow", "roof"] });
    expect(calculatePrice(testModel, selections).total).toBe(400_000 + 9_500 + 9_900 + 14_000);
  });

  it("ignores None in a required category and unknown categories", () => {
    const store = createConfiguratorStore(testModel);
    const before = store.getState().selections;
    store.getState().select("colour", null);
    store.getState().select("seats", "leather");
    expect(store.getState().selections).toBe(before);
  });

  it("goes back to the start with reset", () => {
    const store = createConfiguratorStore(testModel);
    store.getState().select("colour", "grey");
    store.getState().reset();
    expect(store.getState().selections.colour).toEqual(["white"]);
  });

  it("loads other choices, dropping options the car doesn't have", () => {
    const store = createConfiguratorStore(testModel);
    store.getState().load({ colour: ["grey"], wheels: ["gone"], extras: ["tow"] });
    expect(store.getState().selections).toEqual({ colour: ["grey"], wheels: [], extras: ["tow"] });
  });
});
