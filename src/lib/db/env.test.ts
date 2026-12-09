import { describe, expect, it } from "vitest";

import { readDbEnv } from "./env";

describe("readDbEnv", () => {
  it("returns the uri and database name", () => {
    expect(
      readDbEnv({ MONGODB_URI: "mongodb+srv://u:p@cluster.example.net/", MONGODB_DB: "test" }),
    ).toEqual({ uri: "mongodb+srv://u:p@cluster.example.net/", dbName: "test" });
  });

  it("defaults the database name to configauto", () => {
    expect(readDbEnv({ MONGODB_URI: "mongodb://localhost:27017" }).dbName).toBe("configauto");
  });

  it("throws when MONGODB_URI is missing or empty", () => {
    expect(() => readDbEnv({})).toThrow(/MONGODB_URI is not set/);
    expect(() => readDbEnv({ MONGODB_URI: "  " })).toThrow(/MONGODB_URI is not set/);
  });

  it("throws on a wrong scheme", () => {
    expect(() => readDbEnv({ MONGODB_URI: "postgres://localhost" })).toThrow(/must start with/);
  });

  it("throws when the .env.example placeholders were not replaced", () => {
    expect(() =>
      readDbEnv({ MONGODB_URI: "mongodb+srv://<user>:<password>@<cluster>.mongodb.net/" }),
    ).toThrow(/placeholders/);
  });
});
