import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { deleteCarAction } from "@/features/admin/actions";
import { CarForm } from "@/features/admin/car-form";
import { CarHeader } from "@/features/admin/car-header";
import { DeleteSection } from "@/features/admin/delete-section";
import { getAdminBrands, getAdminCar } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

export const instant = false;

type Props = PageProps<"/admin/cars/[brand]/[model]/details">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model } = await params;
  await requireAdmin(`/admin/cars/${brand}/${model}`);
  const data = await getAdminCar(brand, model);
  return data ? { title: `${data.brand.name} ${data.car.name} details` } : {};
}

export default async function EditDetailsPage({ params }: Props) {
  const { brand: brandSlug, model } = await params;
  await requireAdmin(`/admin/cars/${brandSlug}/${model}`);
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
        <DeleteSection
          label="Delete car"
          warning={`Delete ${data.brand.name} ${data.car.name} with its options and pictures? You can't undo this. To only stop customers from seeing it, hide it instead.`}
          onDelete={deleteCarAction.bind(null, { brand: data.brand.slug, model: data.car.slug })}
        />
      </div>
    </>
  );
}
