"use client";

import { useKeptChoices } from "@/features/configurator/kept-choices";
import { LayeredPicture } from "@/features/configurator/layered-picture";
import type { CatalogModel } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";
import { calculatePrice } from "@/lib/pricing/calculate-price";
import { resolveSelections } from "@/lib/pricing/selections";

/**
 * The car someone is logging in to save, with the choices they made, so they can see that
 * nothing is lost. The choices are only in the browser (see kept-choices.ts).
 */
export function KeptCar({
  carName,
  model,
  path,
}: {
  carName: string;
  model: CatalogModel;
  /** Address of the car's configurator. */
  path: string;
}) {
  const kept = useKeptChoices(path);
  const { lines, total } = calculatePrice(model, resolveSelections(model, kept ?? undefined));
  const outside = lines.filter(({ category }) => category.view === "exterior");
  const names = lines.filter(({ option }) => option.price > 0).map(({ option }) => option.name);

  return (
    // Keeps its place until the choices are read, so the wrong car never flashes by.
    <figure className={kept === undefined ? "invisible" : ""}>
      {/* Wider than the column, because the pictures have empty space around the car. */}
      <div className="-mx-6 lg:-mx-10">
        <LayeredPicture
          base={model.images.exterior}
          layers={outside.flatMap(({ option }) => option.layer ?? [])}
          alt={`${carName}: ${outside.map(({ option }) => option.name).join(", ")}`}
          sizes="(min-width: 1024px) 720px, 100vw"
        />
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-medium">{carName}</span>
        <span className="font-medium">{formatPrice(total)}</span>
        {names.length > 0 && (
          <span className="w-full text-sm text-muted max-sm:hidden">{names.join(", ")}</span>
        )}
      </figcaption>
    </figure>
  );
}
