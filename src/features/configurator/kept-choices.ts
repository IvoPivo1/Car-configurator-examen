import type { Selections } from "@/lib/pricing/selections";

/*
 * Visitors who are not logged in can press Save too. Their choices are kept in
 * sessionStorage (they are not sensitive) while they log in, and the login page sends
 * them back with `?save=1`, so the configurator can restore them and open the save form.
 */

const KEY = "configauto:kept-choices";
const PARAM = "save";

/** Keeps the choices for after logging in. Returns the address to come back to. */
export function keepChoicesForLogin(selections: Selections): string {
  const path = window.location.pathname;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path, selections }));
  } catch {
    // Storage can be blocked or full. The user then comes back to the defaults.
  }
  return `${path}?${PARAM}=1`;
}

const isSelections = (value: unknown): value is Selections =>
  typeof value === "object" &&
  value !== null &&
  Object.values(value).every(
    (ids) => Array.isArray(ids) && ids.every((id) => typeof id === "string"),
  );

/**
 * The kept choices if the user has just come back from logging in to save this car,
 * otherwise `null`. Removes them and the `?save=1`, so a reload doesn't ask again.
 */
export function takeKeptChoices(): Selections | null {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(PARAM)) return null;
  url.searchParams.delete(PARAM);
  window.history.replaceState(null, "", url);

  let kept: unknown;
  try {
    kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    sessionStorage.removeItem(KEY);
  } catch {
    return null;
  }
  if (typeof kept !== "object" || kept === null) return null;
  const { path, selections } = kept as { path?: unknown; selections?: unknown };
  // Choices for another car are never loaded into this one.
  return path === url.pathname && isSelections(selections) ? selections : null;
}
