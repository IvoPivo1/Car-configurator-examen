import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ButtonLink } from "@/components/ui/button-link";
import { AddCategories } from "@/features/admin/add-categories";
import { CarHeader } from "@/features/admin/car-header";
import { CategoryDialog } from "@/features/admin/category-dialog";
import { CategorySection } from "@/features/admin/category-section";
import { CopyDialog, type CopySource } from "@/features/admin/copy-dialog";
import { PriceEditor } from "@/features/admin/price-editor";
import { sameName } from "@/lib/admin/names";
import { unusedCategorySuggestions } from "@/lib/admin/suggestions";
import type { AdminBrand, AdminCar } from "@/lib/catalog-types";
import { getAdminBrands, getAdminCar } from "@/server/catalog";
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
  const [data, brands] = await Promise.all([getAdminCar(brandSlug, model), getAdminBrands()]);
  if (!data) notFound();
  const { brand, car } = data;
  const categories = car.optionCategories;
  const stepCount = categories.length;
  const ref = { brand: brand.slug, model: car.slug };
  // With the car in it, because Next.js keeps the previous page hidden in the document.
  const addId = `add-categories-${ref.brand}-${ref.model}`;
  const prices = Object.fromEntries(
    categories.flatMap((category) => category.options.map((option) => [option.id, option.price])),
  );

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
        {stepCount > 0 && (
          <ButtonLink href={`#${addId}`} variant="secondary">
            Add category
          </ButtonLink>
        )}
      </div>

      {stepCount > 0 && (
        <div className="mt-8">
          <PriceEditor car={ref} prices={prices}>
            <div className="grid gap-6">
              {categories.map((category, i) => (
                <CategorySection
                  key={category.id}
                  car={ref}
                  category={category}
                  step={i + 1}
                  stepCount={stepCount}
                />
              ))}
            </div>
          </PriceEditor>
        </div>
      )}

      <section
        id={addId}
        aria-labelledby={`${addId}-title`}
        className="mt-8 scroll-mt-8 rounded-2xl bg-stage p-5 sm:p-6"
      >
        <h3 id={`${addId}-title`} className="text-xl font-semibold tracking-[-0.02em]">
          {stepCount > 0 ? "Add more categories" : "Start with these categories"}
        </h3>
        <div className="mt-2">
          <AddCategories
            car={ref}
            suggestions={unusedCategorySuggestions(categories)}
            stepCount={stepCount}
          >
            <CategoryDialog car={ref} step={stepCount + 1} stepCount={stepCount + 1} />
            <CopyDialog car={ref} sources={copySources(brands, brand.slug, car)} />
          </AddCategories>
        </div>
      </section>
    </>
  );
}

/** The other cars with options, first the ones of the same brand. */
function copySources(brands: AdminBrand[], brandSlug: string, car: AdminCar): CopySource[] {
  const sameBrandFirst = [
    ...brands.filter((b) => b.slug === brandSlug),
    ...brands.filter((b) => b.slug !== brandSlug),
  ];
  return sameBrandFirst.flatMap((brand) =>
    brand.cars
      .filter((other) => other.id !== car.id)
      .map((other) => ({
        ref: `${brand.slug}/${other.slug}`,
        name: `${brand.name} ${other.name}`,
        categories: other.optionCategories
          .filter((category) => category.options.length > 0)
          .map(({ id, name, options }) => {
            const own = car.optionCategories.find((c) => sameName(c.name, name))?.options ?? [];
            const added = options.filter((o) => !own.some((mine) => sameName(mine.name, o.name)));
            return { id, name, optionCount: options.length, newCount: added.length };
          }),
      }))
      .filter((source) => source.categories.length > 0),
  );
}
