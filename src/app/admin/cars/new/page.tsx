import type { Metadata } from "next";

import { CarForm } from "@/features/admin/car-form";
import { getAdminBrands } from "@/server/catalog";

export const metadata: Metadata = { title: "Add car" };

export default async function NewCarPage() {
  const brands = await getAdminBrands();

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Add car</h1>
      <p className="mt-3 mb-10 max-w-xl text-muted">
        Start with the car itself. After that you choose what customers can change and what it
        costs.
      </p>
      <CarForm brands={brands.map(({ slug, name }) => ({ slug, name }))} />
    </>
  );
}
