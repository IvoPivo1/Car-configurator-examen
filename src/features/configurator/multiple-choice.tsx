"use client";

import type { CatalogCategory } from "@/lib/catalog-types";

import { preloadLayer } from "./car-preview";
import { OptionCard } from "./option-card";
import { useChosen, useConfigurator } from "./store-context";

/** Checkbox group for any category where the customer can pick several options. */
export function MultipleChoice({
  category,
  labelledBy,
}: {
  category: CatalogCategory;
  labelledBy: string;
}) {
  const chosen = useChosen(category.id);
  const toggle = useConfigurator((state) => state.toggle);

  return (
    <fieldset aria-labelledby={labelledBy} className="grid gap-3">
      {category.options.map((option) => (
        <OptionCard
          key={option.id}
          type="checkbox"
          name={category.id}
          value={option.id}
          label={option.name}
          detail={option.detail}
          price={option.price}
          colour={option.colour}
          checked={chosen.includes(option.id)}
          onChange={() => toggle(category.id, option.id)}
          onPreview={option.layer ? () => preloadLayer(option.layer!) : undefined}
        />
      ))}
    </fieldset>
  );
}
