import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CarHeader } from "@/features/admin/car-header";
import { CategoryDialog } from "@/features/admin/category-dialog";
import { CategorySection } from "@/features/admin/category-section";
import { getAdminCar } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

export const instant = false;

type Props = PageProps<"/admin/cars/[brand]/[model]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model } = await params;
  await requireAdmin(`/admin/cars/${brand}/${model}`);
  const data = await getAdminCar(brand, model);
  return data ? { title: `${data.brand.name} ${data.car.name} options` } : {};
}

export default async function EditOptionsPage({ params }: Props) {
  const { brand: brandSlug, model } = await params;
  await requireAdmin(`/admin/cars/${brandSlug}/${model}`);
  const data = await getAdminCar(brandSlug, model);
  if (!data) notFound();
  const { brand, car } = data;
  const stepCount = car.optionCategories.length;
  const ref = { brand: brand.slug, model: car.slug };

  return (
    <>
      <CarHeader brand={brand} car={car} current="options" />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">What customers can change</h2>
          <p className="mt-1 max-w-xl text-muted">
            Each category is a step in the configurator, in this order.
          </p>
        </div>
        <CategoryDialog car={ref} step={stepCount + 1} stepCount={stepCount + 1} />
      </div>
      {stepCount > 0 ? (
        <div className="mt-8 grid gap-6">
          {car.optionCategories.map((category, i) => (
            <CategorySection
              key={category.id}
              car={ref}
              category={category}
              step={i + 1}
              stepCount={stepCount}
            />
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl bg-stage p-8">
          Nothing to change yet. Add a category, for example Colour, and then its options.
        </p>
      )}
    </>
  );
}
