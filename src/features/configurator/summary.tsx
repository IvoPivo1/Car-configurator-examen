"use client";

import { useId } from "react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format-price";

import { optionPrice } from "./option-price";
import { useConfigurator, usePrice } from "./store-context";

/** Everything that has been chosen, with prices. */
export function Summary({ carName }: { carName: string }) {
  const noteId = useId();
  const categories = useConfigurator((state) => state.model.optionCategories);
  const reset = useConfigurator((state) => state.reset);
  const { base, lines, total } = usePrice();

  return (
    <>
      <dl className="divide-y divide-line">
        <Row label="Model" name={carName} price={formatPrice(base)} />
        {categories.map((category) => {
          const chosen = lines.filter((line) => line.category.id === category.id);
          return chosen.length > 0 ? (
            chosen.map(({ option }) => (
              <Row
                key={option.id}
                label={category.name}
                name={option.name}
                price={optionPrice(option.price)}
              />
            ))
          ) : (
            <Row key={category.id} label={category.name} name="None chosen" />
          );
        })}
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
      <Button variant="secondary" onClick={reset} className="mt-6">
        Start over
      </Button>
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
