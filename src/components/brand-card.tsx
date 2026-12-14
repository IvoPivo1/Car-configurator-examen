import Image from "next/image";

import { ButtonLink } from "@/components/ui/button-link";
import { brandStyle } from "@/lib/brand-style";
import type { CatalogBrand } from "@/lib/catalog-types";

/** Brand panel in the brand's own colours. The link covers the whole card. */
export function BrandCard({ brand }: { brand: CatalogBrand }) {
  return (
    <article
      style={brandStyle(brand.theme)}
      className="relative flex h-full flex-col items-start rounded-3xl bg-brand-accent p-8 text-on-brand-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus md:p-10"
    >
      <Image src={brand.logo.src} alt={brand.logo.alt} width={56} height={56} />
      <h3 className="mt-16 text-4xl font-semibold tracking-[-0.035em] md:mt-24">{brand.name}</h3>
      <p className="mt-3 mb-8 max-w-sm text-lg leading-8">{brand.description}</p>
      <ButtonLink
        href={`/${brand.slug}`}
        prefetch
        className="mt-auto after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none!"
      >
        See {brand.name} models
      </ButtonLink>
    </article>
  );
}
