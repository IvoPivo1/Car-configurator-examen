import Image from "next/image";

import { ButtonLink } from "@/components/ui/button-link";
import type { CatalogModelSummary } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";

/** A car with picture, price, key specs and a link to the configurator. */
export function ModelRow({
  brandSlug,
  model,
  preload = false,
  headingLevel: Heading = "h2",
}: {
  brandSlug: string;
  model: CatalogModelSummary;
  /** For a picture that is visible when the page opens. */
  preload?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const specs = [
    ["Range", model.specs.range],
    ["0–100 km/h", model.specs.acceleration],
    ["Power", model.specs.power],
    ["Seats", model.specs.seats],
  ].filter(([, value]) => value !== undefined);

  return (
    <article className="grid items-center gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
      <div className="rounded-3xl bg-brand-accent px-6 py-10 md:px-12 md:py-16">
        <Image
          src={model.images.main.src}
          alt={model.images.main.alt}
          width={600}
          height={240}
          preload={preload}
          sizes="(min-width: 1024px) 560px, 100vw"
          className="h-auto w-full"
        />
      </div>
      <div>
        <Heading className="text-3xl font-semibold tracking-[-0.03em]">{model.name}</Heading>
        {model.tagline && <p className="mt-1 text-muted">{model.tagline}</p>}
        <p className="mt-5 text-xl font-medium">From {formatPrice(model.basePrice)}</p>
        {specs.length > 0 && (
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="mt-0.5 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <ButtonLink href={`/${brandSlug}/${model.slug}/configure`} prefetch className="mt-8">
          Configure {model.name}
        </ButtonLink>
      </div>
    </article>
  );
}
