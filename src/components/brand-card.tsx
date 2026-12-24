import Image from "next/image";

import { ButtonLink } from "@/components/ui/button-link";
import { brandStyle } from "@/lib/brand-style";
import type { CatalogBrand, CatalogModelSummary } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";

/** Brand panel with its cheapest car. The link covers the whole card. */
export function BrandCard({ brand, cars }: { brand: CatalogBrand; cars: CatalogModelSummary[] }) {
  const car = cars.toSorted((a, b) => a.basePrice - b.basePrice).at(0);
  return (
    <article
      style={brandStyle(brand.theme)}
      className="relative flex h-full flex-col items-start rounded-3xl border border-line p-8 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus md:p-10"
    >
      {car && (
        <Image
          src={car.images.main.src}
          alt={car.images.main.alt}
          width={1600}
          height={640}
          sizes="(min-width: 768px) 480px, 100vw"
          className="mb-8 h-auto w-full"
        />
      )}
      <div className="flex items-center gap-4">
        {/* The name is next to the logo, so the logo itself is decorative. */}
        <Image
          src={brand.logo.src}
          alt=""
          width={48}
          height={48}
          className="size-12 object-contain"
        />
        <h3 className="text-3xl font-semibold tracking-[-0.03em]">{brand.name}</h3>
      </div>
      {brand.description && (
        <p className="mt-4 max-w-sm leading-7 text-muted">{brand.description}</p>
      )}
      {car && (
        <p className="mt-4 font-medium">
          {cars.length} {cars.length === 1 ? "car" : "cars"} from {formatPrice(car.basePrice)}
        </p>
      )}
      <div className="mt-auto pt-8">
        <ButtonLink
          href={`/${brand.slug}`}
          prefetch
          className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none!"
        >
          See {brand.name} models
        </ButtonLink>
      </div>
    </article>
  );
}
