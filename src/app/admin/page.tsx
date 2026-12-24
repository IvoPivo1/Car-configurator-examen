import type { Metadata } from "next";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/button-link";
import { Visibility } from "@/features/admin/visibility";
import { brandStyle } from "@/lib/brand-style";
import type { AdminBrand, AdminCar } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";
import { getAdminBrands } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

// Checks the admin role on every visit.
export const instant = false;

// The title template in the admin layout only applies to the pages below this one.
export const metadata: Metadata = { title: { absolute: "All cars · Admin · ConfigAuto" } };

export default async function AdminPage() {
  await requireAdmin("/admin");
  const brands = await getAdminBrands();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">All cars</h1>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/admin/cars/new">Add car</ButtonLink>
          <ButtonLink href="/admin/brands/new" variant="secondary">
            Add brand
          </ButtonLink>
        </div>
      </div>

      {brands.map((brand) => (
        <section
          key={brand.slug}
          aria-labelledby={`brand-${brand.slug}`}
          style={brandStyle(brand.theme)}
          className="mt-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id={`brand-${brand.slug}`} className="text-xl font-semibold tracking-[-0.02em]">
                {brand.name}
              </h2>
              <Visibility visible={brand.published} />
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={`/admin/cars/new?brand=${brand.slug}`}
                variant="secondary"
                aria-label={`Add car to ${brand.name}`}
              >
                Add car
              </ButtonLink>
              <ButtonLink
                href={`/admin/brands/${brand.slug}`}
                variant="secondary"
                aria-label={`Edit brand ${brand.name}`}
              >
                Edit brand
              </ButtonLink>
            </div>
          </div>
          {brand.cars.length > 0 ? (
            <ul className="mt-4 border-t border-line">
              {brand.cars.map((car) => (
                <li key={car.slug} className="border-b border-line">
                  <CarRow brand={brand} car={car} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted">No cars yet.</p>
          )}
        </section>
      ))}
    </>
  );
}

function CarRow({ brand, car }: { brand: AdminBrand; car: AdminCar }) {
  const options = car.optionCategories.reduce((sum, c) => sum + c.options.length, 0);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4 py-5">
      <div className="w-32 shrink-0 rounded-lg bg-brand-accent p-2 sm:w-40">
        <Image
          src={car.images.main.src}
          alt=""
          width={600}
          height={240}
          sizes="160px"
          className="h-auto w-full"
        />
      </div>
      <div className="min-w-36 flex-1">
        <h3 className="text-lg font-semibold">{car.name}</h3>
        <p className="text-sm text-muted">From {formatPrice(car.basePrice)}</p>
      </div>
      <div className="min-w-44 flex-1 text-sm">
        <p>
          {car.optionCategories.length} categories, {options} options
        </p>
        <Visibility visible={car.published} brandHidden={!brand.published} />
      </div>
      <ButtonLink
        href={`/admin/cars/${brand.slug}/${car.slug}`}
        prefetch
        variant="secondary"
        aria-label={`Edit ${brand.name} ${car.name}`}
      >
        Edit
      </ButtonLink>
    </div>
  );
}
