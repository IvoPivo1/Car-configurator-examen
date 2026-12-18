import { describe, expect, it } from "vitest";

import { fieldErrors } from "@/lib/validation/field-errors";

import { loginSchema, PASSWORD_LENGTH, registerSchema, signUpSchema } from "./schemas";

const valid = {
  name: "Kari Nordmann",
  email: "kari@example.com",
  password: "a-long-passphrase",
  confirmPassword: "a-long-passphrase",
};

describe("registerSchema", () => {
  it("accepts a valid form and trims name and email", () => {
    const result = registerSchema.parse({
      ...valid,
      name: "  Kari  ",
      email: " kari@example.com ",
    });
    expect(result.name).toBe("Kari");
    expect(result.email).toBe("kari@example.com");
  });

  it("gives one error per field, linked to the right field", () => {
    const result = registerSchema.safeParse({
      name: " ",
      email: "kari",
      password: "short",
      confirmPassword: "",
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(fieldErrors(result.error)).toEqual({
      name: "Enter your name",
      email: "Enter an email address like name@example.com",
      password: `Use at least ${PASSWORD_LENGTH.min} characters`,
      confirmPassword: "Repeat your password",
    });
  });

  it("says when the passwords don't match", () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: "another-passphrase" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(fieldErrors(result.error)).toEqual({ confirmPassword: "The passwords don't match" });
  });

  it("rejects passwords that are too long", () => {
    const long = "x".repeat(PASSWORD_LENGTH.max + 1);
    expect(
      registerSchema.safeParse({ ...valid, password: long, confirmPassword: long }).success,
    ).toBe(false);
  });
});

describe("signUpSchema", () => {
  it("ignores extra fields Better Auth sends", () => {
    expect(signUpSchema.safeParse({ ...valid, rememberMe: true }).success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("does not apply the password length rules", () => {
    expect(loginSchema.safeParse({ email: "kari@example.com", password: "x" }).success).toBe(true);
  });

  it("asks for both fields", () => {
    const result = loginSchema.safeParse({ email: "", password: "" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(fieldErrors(result.error)).toEqual({
      email: "Enter your email address",
      password: "Enter your password",
    });
  });
});
