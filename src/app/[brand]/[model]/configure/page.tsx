import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Configurator } from "@/features/configurator/configurator";
import { getBrandBySlug, getBrands, getModelsByBrand, getModelWithOptions } from "@/server/catalog";

export const instant = false;

export async function generateStaticParams() {
  const brands = await getBrands();
  const params = await Promise.all(
    brands.map(async ({ slug }) => {
      const models = await getModelsByBrand(slug);
      return models.map((model) => ({ brand: slug, model: model.slug }));
    }),
  );
  return params.flat();
}

async function loadPage(params: PageProps<"/[brand]/[model]/configure">["params"]) {
  const { brand: brandSlug, model: modelSlug } = await params;
  const [brand, model] = await Promise.all([
    getBrandBySlug(brandSlug),
    getModelWithOptions(brandSlug, modelSlug),
  ]);
  return brand && model ? { brand, model } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/[brand]/[model]/configure">): Promise<Metadata> {
  const data = await loadPage(params);
  if (!data) return {};
  const name = `${data.brand.name} ${data.model.name}`;
  return {
    title: `Configure ${name}`,
    description: `Choose colour, wheels, interior and extras for your ${name}.`,
  };
}

export default async function ConfigurePage({ params }: PageProps<"/[brand]/[model]/configure">) {
  const data = await loadPage(params);
  if (!data) notFound();
  const { brand, model } = data;

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-8 lg:pb-16">
      <Link
        href={`/${brand.slug}`}
        className="text-sm font-medium text-muted underline underline-offset-4 hover:text-foreground"
      >
        All {brand.name} models
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        {brand.name} {model.name}
      </h1>
      <Configurator brandName={brand.name} model={model} />
    </div>
  );
}
