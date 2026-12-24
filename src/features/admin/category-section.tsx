import type { CatalogCategory } from "@/lib/catalog-types";

import type { CarRef } from "./actions";
import { CategoryDialog } from "./category-dialog";
import { categoryHeadingId } from "./category-heading";
import { OptionDialog } from "./option-dialog";
import { PriceInput } from "./price-editor";
import { QuickOption } from "./quick-option";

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
  const headingId = categoryHeadingId(car, step);

  return (
    <section aria-labelledby={headingId} className="rounded-2xl border border-line">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-5 sm:p-6">
        <div>
          <h3
            id={headingId}
            tabIndex={-1}
            className="scroll-mt-8 text-xl font-semibold tracking-[-0.02em]"
          >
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
              className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-3 sm:px-6"
            >
              {option.colour && (
                <span
                  aria-hidden="true"
                  className="size-9 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: option.colour }}
                />
              )}
              <div className="min-w-40 flex-1">
                <p className="font-medium">{option.name}</p>
                {option.detail && <p className="text-sm text-muted">{option.detail}</p>}
                {option.isDefault && <p className="text-sm text-muted">Chosen from the start</p>}
              </div>
              <PriceInput optionId={option.id} name={option.name} price={option.price} />
              <OptionDialog car={car} category={category} option={option} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-y border-line px-5 py-6 text-muted sm:px-6">
          No options yet. Customers don&apos;t see this step until it has one.
        </p>
      )}

      <div className="p-5 sm:px-6">
        <QuickOption car={car} category={category} />
        <div className="mt-5">
          <OptionDialog car={car} category={category} />
        </div>
      </div>
    </section>
  );
}

function choiceRule({ selection, required }: CatalogCategory): string {
  if (selection === "multiple") return "Customers can choose several";
  return required ? "Customers must choose one" : "Customers can choose one or none";
}
