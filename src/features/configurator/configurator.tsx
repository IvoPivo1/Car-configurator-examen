"use client";

import { useEffect, useId, useState } from "react";
import { flushSync } from "react-dom";

import type { CatalogModel } from "@/lib/catalog-types";
import type { Selections } from "@/lib/pricing/selections";

import { CarPreview, type CarView } from "./car-preview";
import { takeKeptChoices } from "./kept-choices";
import { MultipleChoice } from "./multiple-choice";
import { PriceBar } from "./price-bar";
import { SingleChoice } from "./single-choice";
import { StepNav } from "./step-nav";
import { ConfiguratorProvider, useConfigurator } from "./store-context";
import { Summary, type OpenConfiguration } from "./summary";

// Showing a hidden step starts its animation again, so each step fades in.
const panel = "pt-6 motion-safe:animate-[fade-in_200ms_ease-out]";
const heading =
  "mb-5 scroll-mt-72 text-2xl font-semibold tracking-[-0.02em] focus:outline-none lg:scroll-mt-8";

/**
 * The configurator: one step per option category, then a summary.
 * `saved` opens a saved configuration for changes; the summary then updates it.
 */
export function Configurator({
  brandName,
  model,
  saved,
  preview = false,
}: {
  brandName: string;
  model: CatalogModel;
  saved?: OpenConfiguration & { selections: Selections };
  /** For the admin panel: nothing can be saved, because the car can still be hidden. */
  preview?: boolean;
}) {
  return (
    // A new store for each car and each saved configuration, also when the same page shows another.
    <ConfiguratorProvider
      key={`${model.id}-${saved?.id ?? "new"}`}
      model={model}
      saved={saved?.selections}
    >
      <Steps
        brandName={brandName}
        model={model}
        saved={saved && { id: saved.id, name: saved.name }}
        preview={preview}
      />
    </ConfiguratorProvider>
  );
}

function Steps({
  brandName,
  model,
  saved,
  preview,
}: {
  brandName: string;
  model: CatalogModel;
  saved?: OpenConfiguration;
  preview: boolean;
}) {
  const categories = model.optionCategories;
  const summaryStep = categories.length;

  const id = useId();
  const headingId = (step: number) => `${id}-step-${step}`;

  const [step, setStep] = useState(0);
  const [view, setView] = useState<CarView>(
    categories[0]?.view === "interior" ? "interior" : "exterior",
  );
  const [saveOpen, setSaveOpen] = useState(false);
  const load = useConfigurator((state) => state.load);

  // Restore choices from the home page, or from before logging in to save. Then also open the form.
  // In the next frame, after the page has shown the same choices as the server's HTML.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const kept = takeKeptChoices();
      if (!kept) return;
      load(kept.selections);
      if (!kept.save) return;
      setStep(summaryStep);
      setView("exterior");
      setSaveOpen(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [load, summaryStep]);

  const carName = `${brandName} ${model.name}`;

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
              <Choice category={category} />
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
            saved={saved}
            preview={preview}
            saveOpen={saveOpen}
            onSaveOpenChange={setSaveOpen}
          />
        </section>

        <PriceBar
          onBack={step > 0 ? () => goToStep(step - 1) : undefined}
          onNext={step < summaryStep ? () => goToStep(step + 1) : undefined}
        />
      </div>
    </div>
  );
}
