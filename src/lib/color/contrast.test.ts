import { describe, expect, it } from "vitest";

import { contrastRatio, luminance } from "./contrast";

describe("contrast", () => {
  it("gives 21:1 for black on white and 1:1 for equal colours", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#2F5D50", "#2F5D50")).toBe(1);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#FFFFFF", "#2F5D50")).toBe(contrastRatio("#2F5D50", "#FFFFFF"));
  });

  it("matches known WCAG values", () => {
    // #767676 on white is the classic 4.54:1 grey.
    expect(contrastRatio("#767676", "#FFFFFF")).toBeCloseTo(4.54, 2);
  });

  it("rejects colours that are not 6-digit hex", () => {
    expect(() => luminance("#fff")).toThrow();
    expect(() => luminance("red")).toThrow();
  });
});
