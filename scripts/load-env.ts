import { existsSync } from "node:fs";

// Load .env.local, then .env, like `next dev` does. Values that are already set
// (for example in CI) are never overwritten.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}
