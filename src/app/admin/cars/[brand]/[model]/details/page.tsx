import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CarForm } from "@/features/admin/car-form";
import { CarHeader } from "@/features/admin/car-header";
import { getAdminBrands, getAdminCar } from "@/server/catalog";

export const instant = false;

type Props = PageProps<"/admin/cars/[brand]/[model]/details">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model } = await params;
  const data = await getAdminCar(brand, model);
  return data ? { title: `${data.brand.name} ${data.car.name} details` } : {};
}

export default async function EditDetailsPage({ params }: Props) {
  const { brand: brandSlug, model } = await params;
  const [data, brands] = await Promise.all([getAdminCar(brandSlug, model), getAdminBrands()]);
  if (!data) notFound();

  return (
    <>
      <CarHeader brand={data.brand} car={data.car} current="details" />
      <div className="mt-8">
        <CarForm
          brands={brands.map(({ slug, name }) => ({ slug, name }))}
          brandSlug={data.brand.slug}
          car={data.car}
        />
      </div>
    </>
  );
}
