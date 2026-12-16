import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/lib/auth/auth";

/** Better Auth's endpoints: register, log in, log out and session, under /api/auth. */
export const { GET, POST } = toNextJsHandler((request) => getAuth().handler(request));
