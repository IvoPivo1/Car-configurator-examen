import type { CatalogCategory } from "@/lib/catalog-types";

import { OptionCard } from "./option-card";

/** Radio group for any category where the user picks one option. */
export function SingleChoice({
  category,
  labelledBy,
}: {
  category: CatalogCategory;
  labelledBy: string;
}) {
  const hasDefault = category.options.some((option) => option.isDefault);

  return (
    <fieldset aria-labelledby={labelledBy} className="grid gap-3">
      {!category.required && (
        <OptionCard
          type="radio"
          name={category.id}
          value=""
          label="None"
          price={0}
          defaultChecked={!hasDefault}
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
          defaultChecked={option.isDefault}
        />
      ))}
    </fieldset>
  );
}
