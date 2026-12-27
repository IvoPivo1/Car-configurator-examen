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
      {/* No panel behind the car: the renders have a soft shadow that needs a white page. */}
      <Image
        src={model.images.main.src}
        alt={model.images.main.alt}
        width={1600}
        height={640}
        preload={preload}
        sizes="(min-width: 1024px) 640px, 100vw"
        className="h-auto w-full"
      />
      <div>
        <Heading className="text-3xl font-semibold tracking-[-0.03em]">{model.name}</Heading>
        {model.tagline && <p className="mt-1 text-muted">{model.tagline}</p>}
        {/* Not a <p>: WAVE takes a short, big paragraph for a heading. */}
        <div className="mt-5 text-xl font-medium">From {formatPrice(model.basePrice)}</div>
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
