/** Pages that should never be the place we send someone back to after logging in. */
const NO_RETURN = ["/login", "/register", "/api"];

/**
 * Turns the `next` value from the login link into a safe path on this site.
 * Anything that could lead to another website (`//evil.com`, `https://…`,
 * `/\evil.com`) or back to the login page falls back to `fallback`.
 */
export function safeRedirectPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  // Browsers read "\" as "/", and control characters can hide a second "/".
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;

  const origin = "http://localhost";
  let url: URL;
  try {
    url = new URL(value, origin);
  } catch {
    return fallback;
  }
  if (url.origin !== origin) return fallback;

  const isBlocked = NO_RETURN.some(
    (path) => url.pathname === path || url.pathname.startsWith(`${path}/`),
  );
  if (isBlocked) return fallback;

  return `${url.pathname}${url.search}${url.hash}`;
}

/** The car someone is logging in to save: they come back to its configurator with `?save=1`. */
export function carToSave(next: string): { brand: string; model: string; path: string } | null {
  const match = /^(\/([a-z0-9-]+)\/([a-z0-9-]+)\/configure)\?save=1$/.exec(next);
  return match && { path: match[1], brand: match[2], model: match[3] };
}

/** The login page address that brings the user back to `returnTo` afterwards. */
export function loginPath(returnTo: string): string {
  const next = safeRedirectPath(returnTo, "");
  return next && next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login";
}
