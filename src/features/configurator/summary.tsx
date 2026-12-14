import { useId } from "react";

import type { CatalogCategory, CatalogOption } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";

import { optionPrice } from "./option-price";

export type SelectedOptions = { category: CatalogCategory; options: CatalogOption[] }[];

/** Everything that has been chosen, with prices. */
export function Summary({
  carName,
  basePrice,
  selected,
  total,
}: {
  carName: string;
  basePrice: number;
  selected: SelectedOptions;
  total: number;
}) {
  const noteId = useId();

  return (
    <>
      <dl className="divide-y divide-line">
        <Row label="Model" name={carName} price={formatPrice(basePrice)} />
        {selected.map(({ category, options }) =>
          options.length > 0 ? (
            options.map((option) => (
              <Row
                key={option.id}
                label={category.name}
                name={option.name}
                price={optionPrice(option.price)}
              />
            ))
          ) : (
            <Row key={category.id} label={category.name} name="None chosen" />
          ),
        )}
        <div className="flex items-baseline justify-between gap-4 py-4 font-semibold">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      <button
        type="button"
        disabled
        aria-describedby={noteId}
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-stage px-5 text-sm font-medium text-muted"
      >
        Save configuration
      </button>
      <p id={noteId} className="mt-3 text-sm text-muted">
        You can save your car when accounts are ready.
      </p>
    </>
  );
}

function Row({ label, name, price }: { label: string; name: string; price?: string }) {
  return (
    <div className="py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 flex items-baseline justify-between gap-4">
        <span className="font-medium">{name}</span>
        {price && <span className="shrink-0 text-sm">{price}</span>}
      </dd>
    </div>
  );
}
