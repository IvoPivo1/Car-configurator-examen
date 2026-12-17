import { optionPrice } from "@/features/configurator/option-price";
import type { CatalogCategory } from "@/lib/catalog-types";

import type { CarRef } from "./actions";
import { CategoryDialog } from "./category-dialog";
import { OptionDialog } from "./option-dialog";

/** One option category with its options, as a step in the configurator. */
export function CategorySection({
  car,
  category,
  step,
  stepCount,
}: {
  car: CarRef;
  category: CatalogCategory;
  step: number;
  stepCount: number;
}) {
  const headingId = `category-${step}`;

  return (
    <section aria-labelledby={headingId} className="rounded-2xl border border-line">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-5 sm:p-6">
        <div>
          <h3 id={headingId} className="text-xl font-semibold tracking-[-0.02em]">
            {step}. {category.name}
          </h3>
          <p className="mt-1 text-sm text-muted">{choiceRule(category)}</p>
        </div>
        <CategoryDialog car={car} step={step} stepCount={stepCount} category={category} />
      </div>

      {category.options.length > 0 ? (
        <ul className="border-t border-line">
          {category.options.map((option) => (
            <li
              key={option.id}
              className="flex items-center gap-4 border-b border-line px-5 py-3 sm:px-6"
            >
              {option.colour && (
                <span
                  aria-hidden="true"
                  className="size-9 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: option.colour }}
                />
              )}
              <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-6">
                <div className="sm:flex-1">
                  <p className="font-medium">{option.name}</p>
                  {option.detail && <p className="text-sm text-muted">{option.detail}</p>}
                </div>
                {option.isDefault && <p className="text-sm text-muted">Chosen from the start</p>}
                <p className="text-sm sm:w-28 sm:text-right">{optionPrice(option.price)}</p>
              </div>
              <OptionDialog car={car} category={category} option={option} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-y border-line px-5 py-6 text-muted sm:px-6">
          No options yet. Add the first one so customers have something to choose.
        </p>
      )}

      <div className="p-5 sm:px-6">
        <OptionDialog car={car} category={category} />
      </div>
    </section>
  );
}

function choiceRule({ selection, required }: CatalogCategory): string {
  if (selection === "multiple") return "Customers can choose several";
  return required ? "Customers must choose one" : "Customers can choose one or none";
}
