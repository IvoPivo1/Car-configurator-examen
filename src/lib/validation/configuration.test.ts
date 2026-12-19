import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import {
  configurationInputSchema,
  configurationUpdateSchema,
  isObjectIdHex,
  toSelections,
  toStoredSelections,
} from "./configuration";

const modelId = "65f000000000000000000001";
const categoryId = "65f000000000000000000002";
const optionId = "65f000000000000000000003";

const valid = { name: "My winter setup", modelId, selections: { [categoryId]: [optionId] } };

describe("configurationInputSchema", () => {
  it("accepts a name, a car and selections", () => {
    expect(configurationInputSchema.parse(valid)).toEqual(valid);
  });

  it("trims the name", () => {
    expect(configurationInputSchema.parse({ ...valid, name: "  Winter  " }).name).toBe("Winter");
  });

  it("needs a name of at most 80 characters", () => {
    expect(configurationInputSchema.safeParse({ ...valid, name: "   " }).success).toBe(false);
    expect(configurationInputSchema.safeParse({ ...valid, name: "a".repeat(81) }).success).toBe(
      false,
    );
  });

  it("refuses a user id or a price from the browser", () => {
    expect(configurationInputSchema.safeParse({ ...valid, userId: "someone" }).success).toBe(false);
    expect(configurationInputSchema.safeParse({ ...valid, totalPrice: 1 }).success).toBe(false);
  });

  it("refuses ids that are not MongoDB ids", () => {
    expect(configurationInputSchema.safeParse({ ...valid, modelId: "fjord" }).success).toBe(false);
    expect(
      configurationInputSchema.safeParse({ ...valid, selections: { colour: [optionId] } }).success,
    ).toBe(false);
    expect(
      configurationInputSchema.safeParse({ ...valid, selections: { [categoryId]: [{}] } }).success,
    ).toBe(false);
  });
});

describe("configurationUpdateSchema", () => {
  it("does not let the car be changed", () => {
    const { name, selections } = valid;
    expect(configurationUpdateSchema.parse({ name, selections })).toEqual({ name, selections });
    expect(configurationUpdateSchema.safeParse(valid).success).toBe(false);
  });
});

describe("isObjectIdHex", () => {
  it("accepts only 24 hex characters", () => {
    expect(isObjectIdHex(modelId)).toBe(true);
    expect(isObjectIdHex("123456789012")).toBe(false);
    expect(isObjectIdHex(`${modelId}0`)).toBe(false);
    expect(isObjectIdHex(undefined)).toBe(false);
  });
});

describe("toSelections and toStoredSelections", () => {
  it("turn hex ids into ObjectIds and back", () => {
    const stored = toStoredSelections({ [categoryId]: [optionId] });
    expect(stored).toEqual([
      { categoryId: new ObjectId(categoryId), optionIds: [new ObjectId(optionId)] },
    ]);
    expect(toSelections(stored)).toEqual({ [categoryId]: [optionId] });
  });
});
