import type { Metadata } from "next";

import { CarForm } from "@/features/admin/car-form";
import { getAdminBrands } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

// Checks the admin role on every visit.
export const instant = false;

export const metadata: Metadata = { title: "Add car" };

/** `?brand=` chooses the brand from the start, for example right after adding it. */
export default async function NewCarPage({ searchParams }: PageProps<"/admin/cars/new">) {
  await requireAdmin("/admin/cars/new");
  const [brands, { brand: slug }] = await Promise.all([getAdminBrands(), searchParams]);
  const brand = brands.find((b) => b.slug === slug);

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Add car</h1>
      <p className="mt-3 mb-10 max-w-xl text-muted">
        {brand?.cars.length === 0 && `${brand.name} is saved. Now add its first car. `}
        Only a name and a price are needed to start. After that you choose what customers can
        change. The car stays hidden until you show it.
      </p>
      <CarForm brands={brands.map(({ slug, name }) => ({ slug, name }))} brandSlug={brand?.slug} />
    </>
  );
}
