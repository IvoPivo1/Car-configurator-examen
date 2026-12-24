import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import type { AdminBrand, AdminCar } from "@/lib/catalog-types";

import { Visibility } from "./visibility";

/** Car name, status and the links between the car's pages. */
export function CarHeader({
  brand,
  car,
  current,
}: {
  brand: AdminBrand;
  car: AdminCar;
  current: "options" | "details" | "preview";
}) {
  const base = `/admin/cars/${brand.slug}/${car.slug}`;
  const tabs = [
    { key: "options", href: base, label: "Options and prices" },
    { key: "details", href: `${base}/details`, label: "Car details" },
    { key: "preview", href: `${base}/preview`, label: "Preview" },
  ];
  const carName = `${brand.name} ${car.name}`;
  const visible = brand.published && car.published;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{carName}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <Visibility visible={car.published} brandHidden={!brand.published} />
            {car.published && !brand.published && (
              <Link
                href={`/admin/brands/${brand.slug}`}
                className="text-sm font-medium underline underline-offset-4"
              >
                Edit {brand.name}
              </Link>
            )}
          </div>
        </div>
        {visible && (
          <ButtonLink href={`/${brand.slug}/${car.slug}/configure`} variant="secondary">
            View as customer
          </ButtonLink>
        )}
      </div>
      <nav aria-label={carName} className="mt-8 border-b border-line">
        <ul className="flex flex-wrap gap-x-6">
          {tabs.map((tab) => (
            <li key={tab.key}>
              <Link
                href={tab.href}
                prefetch
                aria-current={tab.key === current ? "page" : undefined}
                className="-mb-px flex h-11 items-center whitespace-nowrap border-b-2 border-transparent text-sm font-medium text-muted hover:text-foreground aria-[current=page]:border-brand aria-[current=page]:text-foreground"
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
