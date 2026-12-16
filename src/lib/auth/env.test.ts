import { describe, expect, it } from "vitest";

import { readAuthEnv } from "./env";

const secret = "a".repeat(32);

describe("readAuthEnv", () => {
  it("returns the secret and the origin of the base URL", () => {
    expect(
      readAuthEnv({ BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: "https://example.com/" }),
    ).toEqual({ secret, baseURL: "https://example.com" });
  });

  it("throws when the secret is missing or too short", () => {
    expect(() => readAuthEnv({ BETTER_AUTH_URL: "http://localhost:3000" })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
    expect(() =>
      readAuthEnv({ BETTER_AUTH_SECRET: "short", BETTER_AUTH_URL: "http://localhost:3000" }),
    ).toThrow(/at least 32/);
  });

  it("throws when the base URL is missing or not http(s)", () => {
    expect(() => readAuthEnv({ BETTER_AUTH_SECRET: secret })).toThrow(/BETTER_AUTH_URL/);
    expect(() =>
      readAuthEnv({ BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: "localhost:3000" }),
    ).toThrow(/BETTER_AUTH_URL/);
    expect(() =>
      readAuthEnv({ BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: "ftp://example.com" }),
    ).toThrow(/BETTER_AUTH_URL/);
  });
});
