import { useMemo, useSyncExternalStore } from "react";

import type { Selections } from "@/lib/pricing/selections";

/*
 * Visitors who are not logged in can press Save too. Their choices are kept in
 * sessionStorage (they are not sensitive) while they log in, and the login page sends
 * them back with `?save=1`, so the configurator can restore them and open the save form.
 * The home page keeps the colour chosen there the same way, without `?save=1`.
 */

const KEY = "configauto:kept-choices";
const PARAM = "save";

/** Keeps the choices for the configurator at `path`. */
export function keepChoices(path: string, selections: Selections) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path, selections }));
  } catch {
    // Storage can be blocked or full. The user then starts with the defaults.
  }
}

/** Keeps the choices for after logging in. Returns the address to come back to. */
export function keepChoicesForLogin(selections: Selections): string {
  const path = window.location.pathname;
  keepChoices(path, selections);
  return `${path}?${PARAM}=1`;
}

const isSelections = (value: unknown): value is Selections =>
  typeof value === "object" &&
  value !== null &&
  Object.values(value).every(
    (ids) => Array.isArray(ids) && ids.every((id) => typeof id === "string"),
  );

/** Reads choices kept for the configurator at `path`. Choices for another car are never used. */
export function parseKeptChoices(raw: string | null, path: string): Selections | null {
  try {
    const kept: unknown = JSON.parse(raw ?? "null");
    if (typeof kept !== "object" || kept === null) return null;
    const { path: keptPath, selections } = kept as { path?: unknown; selections?: unknown };
    return keptPath === path && isSelections(selections) ? selections : null;
  } catch {
    return null;
  }
}

function readStorage(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const neverChanges = () => () => {};

/**
 * The choices kept for the car at `path`, without removing them, or `null`. `undefined` until
 * the browser has read them.
 */
export function useKeptChoices(path: string): Selections | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(
    neverChanges,
    readStorage,
    () => undefined,
  );
  return useMemo(() => (raw === undefined ? undefined : parseKeptChoices(raw, path)), [raw, path]);
}

/**
 * The kept choices for this car, or `null`. `save` is true if the user has just come back
 * from logging in to save it. Removes both, so a reload doesn't restore or ask again.
 */
export function takeKeptChoices(): { selections: Selections; save: boolean } | null {
  const url = new URL(window.location.href);
  const save = url.searchParams.has(PARAM);
  if (save) {
    url.searchParams.delete(PARAM);
    window.history.replaceState(null, "", url);
  }

  const selections = parseKeptChoices(readStorage(), url.pathname);
  if (!selections) return null;
  sessionStorage.removeItem(KEY);
  return { selections, save };
}
