import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { deleteBrandAction } from "@/features/admin/actions";
import { BrandForm } from "@/features/admin/brand-form";
import { DeleteSection } from "@/features/admin/delete-section";
import { Visibility } from "@/features/admin/visibility";
import { getAdminBrands } from "@/server/catalog";
import { requireAdmin } from "@/server/session";

// Checks the admin role on every visit.
export const instant = false;

type Props = PageProps<"/admin/brands/[brand]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand: slug } = await params;
  await requireAdmin(`/admin/brands/${slug}`);
  const brand = (await getAdminBrands()).find((b) => b.slug === slug);
  return brand ? { title: `${brand.name} brand` } : {};
}

export default async function EditBrandPage({ params }: Props) {
  const { brand: slug } = await params;
  await requireAdmin(`/admin/brands/${slug}`);
  const brand = (await getAdminBrands()).find((b) => b.slug === slug);
  if (!brand) notFound();
  const carNames = brand.cars.map((car) => car.name).join(", ");

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{brand.name}</h1>
      <div className="mt-2 mb-10">
        <Visibility visible={brand.published} />
      </div>
      <BrandForm brand={brand} />
      <DeleteSection
        label="Delete brand"
        warning={`Delete ${brand.name}${carNames && ` and its cars (${carNames})`}? You can't undo this. To only stop customers from seeing it, hide it instead.`}
        onDelete={deleteBrandAction.bind(null, brand.slug)}
      />
    </>
  );
}
