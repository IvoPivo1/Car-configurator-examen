"use client";

import { useId } from "react";

import type { CatalogOption } from "@/lib/catalog-types";

import { preloadLayer } from "./car-preview";
import { optionPrice } from "./option-price";

/**
 * Colour samples to choose between, like a sample card: the colour, its name and its price.
 * The name is always there, because not everyone can tell the colours apart.
 */
export function SampleChoice({
  legend,
  options,
  chosen,
  onChoose,
  sizes,
}: {
  legend: string;
  /** Every option has a colour and a picture. */
  options: CatalogOption[];
  chosen: CatalogOption;
  onChoose: (option: CatalogOption) => void;
  /** Sizes of the picture the choice changes, to load the next one ahead of time. */
  sizes: string;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-x-3 gap-y-5 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] sm:gap-x-4">
        {options.map((option) => {
          const load = () => preloadLayer(option.layer!, sizes);
          return (
            <label key={option.id} onPointerEnter={load} className="group cursor-pointer text-sm">
              <input
                type="radio"
                name={name}
                checked={option.id === chosen.id}
                onChange={() => onChoose(option)}
                onFocus={load}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                style={{ backgroundColor: option.colour }}
                className="block h-12 rounded-md border border-foreground/20 ring-offset-3 ring-offset-background transition-[height] forced-color-adjust-none group-hover:border-foreground/60 peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-6 peer-focus-visible:outline-focus sm:h-16"
              />
              <span className="mt-3 block font-medium">{option.name}</span>
              <span className="block text-muted">{optionPrice(option.price)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
