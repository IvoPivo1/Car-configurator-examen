import { notFound } from "next/navigation";

import { brandStyle } from "@/lib/brand-style";
import { getAdminCar } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

// Checks the admin role on every visit, and everything here depends on the car in the URL.
export const instant = false;

export default async function EditCarLayout({
  children,
  params,
}: LayoutProps<"/admin/cars/[brand]/[model]">) {
  const { brand, model } = await params;
  await requireAdmin(`/admin/cars/${brand}/${model}`);
  const data = await getAdminCar(brand, model);
  if (!data) notFound();

  return <div style={brandStyle(data.brand.theme)}>{children}</div>;
}
