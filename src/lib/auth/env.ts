export type AuthEnv = {
  secret: string;
  baseURL: string;
};

/** Better Auth needs at least 32 characters to sign cookies safely. */
const MIN_SECRET_LENGTH = 32;

/**
 * Reads the Better Auth settings from environment variables.
 * Throws a clear error when they are missing, so a bad `.env.local` fails fast.
 */
export function readAuthEnv(env: Record<string, string | undefined> = process.env): AuthEnv {
  const secret = env.BETTER_AUTH_SECRET?.trim() ?? "";
  const baseURL = env.BETTER_AUTH_URL?.trim() ?? "";

  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `BETTER_AUTH_SECRET must be at least ${MIN_SECRET_LENGTH} characters. Generate one with: npx @better-auth/cli secret`,
    );
  }

  if (!URL.canParse(baseURL) || !/^https?:$/.test(new URL(baseURL).protocol)) {
    throw new Error(
      'BETTER_AUTH_URL must be the full address of the app, for example "http://localhost:3000".',
    );
  }

  return { secret, baseURL: new URL(baseURL).origin };
}
