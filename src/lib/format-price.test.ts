import { describe, expect, it } from "vitest";
import { formatPrice } from "./format-price";

describe("formatPrice", () => {
  it("formats a price in NOK without decimals", () => {
    const result = formatPrice(459900);
    expect(result).toContain("459");
    expect(result).toContain("900");
    expect(result).toContain("kr");
  });
});
