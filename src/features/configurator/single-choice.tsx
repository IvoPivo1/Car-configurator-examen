"use client";

import { useId } from "react";

import type { CatalogCategory } from "@/lib/catalog-types";

import { preloadLayer } from "./car-preview";
import { OptionCard } from "./option-card";
import { useChosen, useConfigurator } from "./store-context";

/** Radio group for any category where the customer picks one option. */
export function SingleChoice({ category }: { category: CatalogCategory }) {
  // Next.js keeps the previous page hidden in the document. With the same name, this car's
  // radios there and here would be one group, and choosing an option here would not stick.
  const name = useId();
  const chosen = useChosen(category.id);
  const select = useConfigurator((state) => state.select);

  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">{category.name}</legend>
      {!category.required && (
        <OptionCard
          type="radio"
          name={name}
          value=""
          label="None"
          price={0}
          checked={chosen.length === 0}
          onChange={() => select(category.id, null)}
        />
      )}
      {category.options.map((option) => (
        <OptionCard
          key={option.id}
          type="radio"
          name={name}
          value={option.id}
          label={option.name}
          detail={option.detail}
          price={option.price}
          colour={option.colour}
          checked={chosen.includes(option.id)}
          onChange={() => select(category.id, option.id)}
          onPreview={option.layer ? () => preloadLayer(option.layer!) : undefined}
        />
      ))}
    </fieldset>
  );
}
