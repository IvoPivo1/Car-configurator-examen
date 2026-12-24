import type { Metadata } from "next";

import { BrandForm } from "@/features/admin/brand-form";
import { requireAdmin } from "@/server/session";

// Checks the admin role on every visit.
export const instant = false;

export const metadata: Metadata = { title: "Add brand" };

export default async function NewBrandPage() {
  await requireAdmin("/admin/brands/new");

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Add brand</h1>
      <p className="mt-3 mb-10 max-w-xl text-muted">
        A brand has its own logo and colours. After saving it, you add its first car.
      </p>
      <BrandForm />
    </>
  );
}
