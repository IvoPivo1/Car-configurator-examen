import { MongoClient, type MongoClientOptions } from "mongodb";

const options: MongoClientOptions = {
  appName: "configauto",
  // Serverless functions are short-lived, so keep the pool small.
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10_000,
};

/**
 * Creates a MongoClient without connecting it.
 * App code should use `getDb()` from `./client`; scripts (seed, health check)
 * use this directly because they run outside Next.js.
 */
export function createMongoClient(uri: string): MongoClient {
  return new MongoClient(uri, options);
}
