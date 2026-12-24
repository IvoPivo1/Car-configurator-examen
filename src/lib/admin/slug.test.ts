import { describe, expect, it } from "vitest";

import { slugSchema } from "@/lib/validation/catalog";

import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Fjord GT", "fjord-gt"],
    ["  Volvo  EX30 ", "volvo-ex30"],
    ["Škoda", "skoda"],
    ["Citroën ë-C4", "citroen-e-c4"],
    ["Blå Ærlig Øy", "bla-aerlig-oy"],
    ["Größe", "grosse"],
    ["Coupé (2027)!", "coupe-2027"],
  ])("turns %j into %j", (name, slug) => {
    expect(slugify(name)).toBe(slug);
    expect(slugSchema.safeParse(slugify(name)).success).toBe(true);
  });

  it("fits the longest web address and doesn't end in a dash", () => {
    const slug = slugify(`${"a".repeat(59)} and more`);
    expect(slug).toBe("a".repeat(59));
  });

  it("is empty when no letter or number can be used", () => {
    expect(slugify("??")).toBe("");
    expect(slugify("红旗")).toBe("");
  });
});
