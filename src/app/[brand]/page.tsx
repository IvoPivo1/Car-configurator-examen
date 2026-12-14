import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { ModelRow } from "@/components/model-row";
import { ButtonLink } from "@/components/ui/button-link";
import { getBrandBySlug, getBrands, getModelsByBrand } from "@/server/catalog";

export const instant = false;

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((brand) => ({ brand: brand.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[brand]">): Promise<Metadata> {
  const brand = await getBrandBySlug((await params).brand);
  if (!brand) return {};
  return { title: `${brand.name} models`, description: brand.description };
}

export default async function BrandPage({ params }: PageProps<"/[brand]">) {
  const { brand: slug } = await params;
  const [brand, models] = await Promise.all([getBrandBySlug(slug), getModelsByBrand(slug)]);
  if (!brand) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 md:py-16">
      <Image src={brand.logo.src} alt={brand.logo.alt} width={48} height={48} />
      <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
        {brand.name} models
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-muted">{brand.description}</p>

      {models.length > 0 ? (
        <ul className="mt-12 grid gap-16">
          {models.map((model, i) => (
            <li key={model.slug}>
              <ModelRow brandSlug={brand.slug} model={model} preload={i === 0} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-12 rounded-2xl bg-stage p-8">
          <p>{brand.name} has no models to configure yet.</p>
          <ButtonLink href="/#cars" variant="secondary" className="mt-6">
            Choose another brand
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
