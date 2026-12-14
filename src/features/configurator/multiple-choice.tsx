import type { CatalogCategory } from "@/lib/catalog-types";

import { OptionCard } from "./option-card";

/** Checkbox group for any category where the user can pick several options. */
export function MultipleChoice({
  category,
  labelledBy,
}: {
  category: CatalogCategory;
  labelledBy: string;
}) {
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
          defaultChecked={option.isDefault}
        />
      ))}
    </fieldset>
  );
}
