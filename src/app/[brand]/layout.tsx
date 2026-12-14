import { notFound } from "next/navigation";

import { brandStyle } from "@/lib/brand-style";
import { getBrandBySlug } from "@/server/catalog";

// The whole page depends on the brand in the URL, so there is no shared shell to show first.
export const instant = false;
// Catalogue pages are always static. This also gives unknown brands and models a real 404 status.
export const ensureStatic = "navigation";

/** Gives every page under a brand that brand's colours. */
export default async function BrandLayout({ children, params }: LayoutProps<"/[brand]">) {
  const { brand: slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  return (
    <div style={brandStyle(brand.theme)} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
