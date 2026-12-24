import { describe, expect, it } from "vitest";

import { parseKeptChoices } from "./kept-choices";

const kept = (value: unknown) => JSON.stringify(value);

describe("parseKeptChoices", () => {
  const selections = { colour: ["blue"], extras: [] };

  it("reads the choices for this car", () => {
    expect(
      parseKeptChoices(kept({ path: "/a/b/configure", selections }), "/a/b/configure"),
    ).toEqual(selections);
  });

  it("never reads choices for another car", () => {
    expect(
      parseKeptChoices(kept({ path: "/a/c/configure", selections }), "/a/b/configure"),
    ).toBeNull();
  });

  it("is null for nothing, broken text and other shapes", () => {
    for (const raw of [
      null,
      "{",
      "null",
      kept({ path: "/a/b/configure" }),
      kept({ path: "/a/b/configure", selections: { colour: "blue" } }),
      kept({ path: "/a/b/configure", selections: null }),
    ]) {
      expect(parseKeptChoices(raw, "/a/b/configure")).toBeNull();
    }
  });
});
