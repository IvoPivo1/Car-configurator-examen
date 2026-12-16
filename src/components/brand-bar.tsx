import Image from "next/image";
import Link from "next/link";

import type { CatalogBrand } from "@/lib/catalog-types";

/** Shows which brand's pages you are on, under the ConfigAuto header. */
export function BrandBar({ brand }: { brand: CatalogBrand }) {
  return (
    <div className="border-b border-line">
      <div className="mx-auto flex h-14 max-w-6xl items-center px-6">
        <Link
          href={`/${brand.slug}`}
          className="flex items-center gap-3 rounded-md text-[15px] font-semibold tracking-tight"
        >
          {/* The brand name next to the logo is the link text, so the logo itself is decorative. */}
          <Image src={brand.logo.src} alt="" width={32} height={32} className="size-8" />
          {brand.name}
        </Link>
      </div>
    </div>
  );
}
