import type { Metadata } from "next";

import { toSavedItem } from "@/features/configurations/saved-items";
import { SavedList } from "@/features/configurations/saved-list";
import { getPublishedCars } from "@/server/catalog";
import { listMine } from "@/server/configurations";
import { requireUser } from "@/server/session";

// Reads the login cookie and the user's own configurations on every visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Saved configurations",
  robots: { index: false },
};

export default async function SavedConfigurationsPage() {
  await requireUser("/account/configurations");
  const [configurations, cars] = await Promise.all([listMine(), getPublishedCars()]);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 md:py-16">
      <SavedList items={configurations.map((c) => toSavedItem(c, cars))} />
    </div>
  );
}
