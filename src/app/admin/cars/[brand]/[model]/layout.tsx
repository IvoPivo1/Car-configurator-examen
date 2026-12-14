import { notFound } from "next/navigation";

import { brandStyle } from "@/lib/brand-style";
import { getAdminBrands, getAdminCar } from "@/server/catalog";

// Everything here depends on the car in the URL, so there is no shared shell to show first.
export const instant = false;
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const brands = await getAdminBrands();
  return brands.flatMap((brand) =>
    brand.cars.map((car) => ({ brand: brand.slug, model: car.slug })),
  );
}

export default async function EditCarLayout({
  children,
  params,
}: LayoutProps<"/admin/cars/[brand]/[model]">) {
  const { brand, model } = await params;
  const data = await getAdminCar(brand, model);
  if (!data) notFound();

  return <div style={brandStyle(data.brand.theme)}>{children}</div>;
}
