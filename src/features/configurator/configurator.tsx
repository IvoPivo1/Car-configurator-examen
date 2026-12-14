"use client";

import { useId, useState } from "react";
import { flushSync } from "react-dom";

import type { CatalogModel } from "@/lib/catalog-types";

import { CarPreview, type CarView } from "./car-preview";
import { MultipleChoice } from "./multiple-choice";
import { PriceBar } from "./price-bar";
import { SingleChoice } from "./single-choice";
import { StepNav } from "./step-nav";
import { Summary, type SelectedOptions } from "./summary";

const panel = "pt-6";
const heading =
  "mb-5 scroll-mt-72 text-2xl font-semibold tracking-[-0.02em] focus:outline-none lg:scroll-mt-8";

/**
 * Layout and step navigation of the configurator: one step per option category, then a summary.
 *
 * The options are not connected yet. The price and summary show the model's default choices
 * until the store (#26) and the price calculation (#27) are added.
 */
export function Configurator({ brandName, model }: { brandName: string; model: CatalogModel }) {
  const categories = model.optionCategories;
  const summaryStep = categories.length;

  const id = useId();
  const headingId = (step: number) => `${id}-step-${step}`;

  const [step, setStep] = useState(0);
  const [view, setView] = useState<CarView>(
    categories[0]?.view === "interior" ? "interior" : "exterior",
  );

  const carName = `${brandName} ${model.name}`;
  const selected: SelectedOptions = categories.map((category) => ({
    category,
    options: category.options.filter((option) => option.isDefault),
  }));
  const total = selected
    .flatMap(({ options }) => options)
    .reduce((sum, option) => sum + option.price, model.basePrice);

  function goToStep(next: number) {
    // The summary shows the outside of the car. Steps with no view of their own keep the current one.
    const nextView = next === summaryStep ? "exterior" : categories[next]?.view;
    // Render first, so the new step's heading is visible and can take focus.
    flushSync(() => {
      setStep(next);
      if (nextView === "exterior" || nextView === "interior") setView(nextView);
    });
    const target = document.getElementById(headingId(next));
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="mt-4 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12">
      {/* Only sticky when the screen is tall enough to leave room for the options. */}
      <div className="z-10 -mx-6 bg-background px-6 py-2 lg:mx-0 lg:self-start lg:p-0 [@media(min-height:600px)]:sticky [@media(min-height:600px)]:top-0 lg:[@media(min-height:600px)]:top-6">
        <CarPreview carName={carName} images={model.images} view={view} onViewChange={setView} />
      </div>

      <div className="mt-2 lg:mt-0">
        <StepNav
          steps={[...categories.map((category) => category.name), "Summary"]}
          current={step}
          onSelect={goToStep}
        />

        {/* Every step stays in the page, so choices are kept when the user moves between steps. */}
        {categories.map((category, i) => {
          const Choice = category.selection === "single" ? SingleChoice : MultipleChoice;
          return (
            <section
              key={category.id}
              aria-labelledby={headingId(i)}
              hidden={step !== i}
              className={panel}
            >
              <h2 id={headingId(i)} tabIndex={-1} className={heading}>
                {category.name}
              </h2>
              <Choice category={category} labelledBy={headingId(i)} />
            </section>
          );
        })}
        <section
          aria-labelledby={headingId(summaryStep)}
          hidden={step !== summaryStep}
          className={panel}
        >
          <h2 id={headingId(summaryStep)} tabIndex={-1} className={heading}>
            Summary
          </h2>
          <Summary
            carName={carName}
            basePrice={model.basePrice}
            selected={selected}
            total={total}
          />
        </section>

        <PriceBar
          total={total}
          onBack={step > 0 ? () => goToStep(step - 1) : undefined}
          onNext={step < summaryStep ? () => goToStep(step + 1) : undefined}
        />
      </div>
    </div>
  );
}
