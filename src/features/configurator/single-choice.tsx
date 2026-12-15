"use client";

import type { CatalogCategory } from "@/lib/catalog-types";

import { preloadLayer } from "./car-preview";
import { OptionCard } from "./option-card";
import { useChosen, useConfigurator } from "./store-context";

/** Radio group for any category where the customer picks one option. */
export function SingleChoice({
  category,
  labelledBy,
}: {
  category: CatalogCategory;
  labelledBy: string;
}) {
  const chosen = useChosen(category.id);
  const select = useConfigurator((state) => state.select);

  return (
    <fieldset aria-labelledby={labelledBy} className="grid gap-3">
      {!category.required && (
        <OptionCard
          type="radio"
          name={category.id}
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
          name={category.id}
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
