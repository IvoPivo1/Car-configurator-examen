export type DbEnv = {
  uri: string;
  dbName: string;
};

const DEFAULT_DB_NAME = "configauto";

/**
 * Reads the MongoDB settings from environment variables.
 * Throws a clear error when the connection string is missing or malformed,
 * so a bad `.env.local` fails fast instead of timing out later.
 */
export function readDbEnv(env: Record<string, string | undefined> = process.env): DbEnv {
  const uri = env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and add your MongoDB Atlas connection string.",
    );
  }

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error('MONGODB_URI must start with "mongodb://" or "mongodb+srv://".');
  }

  if (uri.includes("<user>") || uri.includes("<password>") || uri.includes("<cluster>")) {
    throw new Error(
      "MONGODB_URI still contains the placeholders from .env.example. Replace them with your real values.",
    );
  }

  const dbName = env.MONGODB_DB?.trim() || DEFAULT_DB_NAME;

  return { uri, dbName };
}
