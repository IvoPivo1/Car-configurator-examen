import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CarHeader } from "@/features/admin/car-header";
import { PublishButton } from "@/features/admin/publish-button";
import { Configurator } from "@/features/configurator/configurator";
import { whatIsMissing, type Missing } from "@/lib/admin/readiness";
import { withoutEmptyCategories } from "@/lib/catalog-mapping";
import { getAdminCar } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

export const instant = false;

type Props = PageProps<"/admin/cars/[brand]/[model]/preview">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand, model } = await params;
  await requireAdmin(`/admin/cars/${brand}/${model}/preview`);
  const data = await getAdminCar(brand, model);
  return data ? { title: `${data.brand.name} ${data.car.name} preview` } : {};
}

/** The car as customers see it, also while it is hidden, with what is left to do. */
export default async function PreviewPage({ params }: Props) {
  const { brand: brandSlug, model } = await params;
  await requireAdmin(`/admin/cars/${brandSlug}/${model}/preview`);
  const data = await getAdminCar(brandSlug, model);
  if (!data) notFound();
  const { brand, car } = data;

  const missing = whatIsMissing(brand, car);
  const blocked = missing.some((item) => item.required);
  const pages: Record<Missing["page"], { href: string; label: string }> = {
    options: { href: `/admin/cars/${brand.slug}/${car.slug}`, label: "Go to options and prices" },
    details: { href: `/admin/cars/${brand.slug}/${car.slug}/details`, label: "Go to car details" },
    brand: { href: `/admin/brands/${brand.slug}`, label: `Edit ${brand.name}` },
  };
  // One link per page, not one per line: several links in a row to the same place are tiring
  // with a keyboard or a screen reader.
  const groups = [...Map.groupBy(missing, (item) => item.page)];
  const ref = { brand: brand.slug, model: car.slug };
  // With the car in it, because Next.js keeps the previous page hidden in the document.
  const missingId = `missing-${ref.brand}-${ref.model}`;

  return (
    <>
      <CarHeader brand={brand} car={car} current="preview" />

      <section aria-labelledby={missingId} className="mt-8 rounded-2xl bg-stage p-5 sm:p-6">
        <h2 id={missingId} className="text-xl font-semibold tracking-[-0.02em]">
          {missing.length > 0 ? "Left to do" : "This car is ready"}
        </h2>
        {groups.map(([page, items]) => (
          <div key={page} className="mt-3 border-b border-line pb-4 text-sm">
            <ul className="grid gap-2">
              {items.map((item) => (
                <li key={item.text} className="flex gap-3">
                  <span className="w-24 shrink-0 text-muted">
                    {item.required ? "Needed" : "Good to fix"}
                  </span>
                  {item.text}
                </li>
              ))}
            </ul>
            <Link
              href={pages[page].href}
              className="mt-3 inline-block font-medium underline underline-offset-4"
            >
              {pages[page].label}
            </Link>
          </div>
        ))}
        <div className="mt-5">
          {blocked && !car.published ? (
            <p className="text-sm">
              You can show the car to customers when nothing is marked “Needed”.
            </p>
          ) : (
            <PublishButton car={ref} published={car.published} />
          )}
        </div>
      </section>

      <p className="mt-8 text-muted">
        Try the car as a customer. Nothing you choose here is saved.
      </p>
      <Configurator brandName={brand.name} model={withoutEmptyCategories(car)} preview />
    </>
  );
}
