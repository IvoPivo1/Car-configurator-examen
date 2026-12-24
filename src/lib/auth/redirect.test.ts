import { describe, expect, it } from "vitest";

import { carToSave, loginPath, safeRedirectPath } from "./redirect";

describe("safeRedirectPath", () => {
  it("keeps paths on this site, with query and hash", () => {
    expect(safeRedirectPath("/account")).toBe("/account");
    expect(safeRedirectPath("/aurelia/fjord/configure?step=2#colour")).toBe(
      "/aurelia/fjord/configure?step=2#colour",
    );
  });

  it.each([
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "\\\\evil.com",
    "/\t/evil.com",
    "javascript:alert(1)",
    "evil.com",
    "",
  ])("falls back for %j", (value) => {
    expect(safeRedirectPath(value)).toBe("/");
  });

  it("does not send people back to the login, register or API pages", () => {
    expect(safeRedirectPath("/login")).toBe("/");
    expect(safeRedirectPath("/register?next=/account")).toBe("/");
    expect(safeRedirectPath("/api/auth/sign-out")).toBe("/");
    expect(safeRedirectPath("/loginhelp")).toBe("/loginhelp");
  });

  it("falls back for values that are not a single string", () => {
    expect(safeRedirectPath(undefined)).toBe("/");
    expect(safeRedirectPath(["/account", "/admin"])).toBe("/");
    expect(safeRedirectPath(null, "/account")).toBe("/account");
  });

  it("resolves dot segments instead of letting them escape", () => {
    expect(safeRedirectPath("/a/../../admin")).toBe("/admin");
  });
});

describe("loginPath", () => {
  it("adds the return path when there is one", () => {
    expect(loginPath("/account")).toBe("/login?next=%2Faccount");
    expect(loginPath("/")).toBe("/login");
    expect(loginPath("//evil.com")).toBe("/login");
  });
});

describe("carToSave", () => {
  it("finds the car someone is logging in to save", () => {
    expect(carToSave("/nordvik/fjord/configure?save=1")).toEqual({
      brand: "nordvik",
      model: "fjord",
      path: "/nordvik/fjord/configure",
    });
  });

  it("is null for every other address", () => {
    for (const next of [
      "/",
      "/account",
      "/nordvik/fjord/configure",
      "/nordvik/configure?save=1",
      "/account/configurations/1/edit?save=1",
      "/Nordvik/../configure?save=1",
    ]) {
      expect(carToSave(next)).toBeNull();
    }
  });
});
