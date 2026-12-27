"use client";

import { useState, type ReactNode } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import type { CatalogCategory, CatalogModel, CatalogOption } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";
import { calculatePrice } from "@/lib/pricing/calculate-price";
import { defaultSelections, selectOption } from "@/lib/pricing/selections";
import { lightest, nearestColour } from "@/lib/showcase-car";

import { keepChoices } from "./kept-choices";
import { LayeredPicture } from "./layered-picture";
import { optionPrice } from "./option-price";
import { SampleChoice } from "./sample-choice";

/** The paint in the banner, so the car below it is the same one with the lights on. */
const BANNER_PAINT = "#1d355e";

const OUTSIDE = "(min-width: 1280px) 1232px, 100vw";
const INSIDE = "(min-width: 1600px) 1600px, 100vw";

/**
 * The first choices of the configurator, right on the home page: the colour, the interior and
 * what it costs. The choices follow along to the configurator.
 */
export function HomeBuild({
  brand,
  model,
  colours,
  interior,
  children,
}: {
  brand: { slug: string; name: string };
  model: CatalogModel;
  /** Every option in these has a colour and a picture. */
  colours: CatalogCategory;
  interior: CatalogCategory | null;
  /** Shown next to the price. */
  children: ReactNode;
}) {
  const colour = useChoice(() => nearestColour(colours.options, BANNER_PAINT));
  // The section is black, and there the lightest one shows best.
  const seats = useChoice(() => (interior ? lightest(interior.options) : null));

  let selections = selectOption(defaultSelections(model), colours, colour.option.id);
  if (interior && seats.option) selections = selectOption(selections, interior, seats.option.id);
  const { base, lines, total } = calculatePrice(model, selections);

  const carName = `${brand.name} ${model.name}`;
  const href = `/${brand.slug}/${model.slug}/configure`;
  const hasInterior = interior && seats.option;

  return (
    <>
      <section aria-labelledby="colour" className="py-16 md:py-24">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-5 px-6">
          <div>
            <h2 id="colour" className={`${sectionTitle} scroll-mt-10`}>
              Start with the colour
            </h2>
            <p className="mt-2 text-lg text-muted">
              {carName} in {colour.option.name}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {/* Not a <p>: WAVE takes a short, big paragraph for a heading. */}
            <div aria-live="polite" className="text-xl font-semibold whitespace-nowrap">
              <span className="sr-only">Total price </span>
              {formatPrice(total)}
            </div>
            {/* The link to the configurator comes once, with the price at the end. */}
            <ButtonLink href={hasInterior ? "#interior" : "#price"}>
              {hasInterior ? "Next: the interior" : "See the price"}
            </ButtonLink>
          </div>
        </div>
        <div className="mx-auto mt-6 max-w-7xl xl:px-6">
          <LayeredPicture
            base={model.images.exterior}
            layers={colour.layers}
            alt={`${carName} in ${colour.option.name}`}
            sizes={OUTSIDE}
          />
        </div>
        <div className="mx-auto mt-6 max-w-6xl px-6">
          <SampleChoice
            legend={`${colours.name} of the ${model.name}`}
            options={colours.options}
            chosen={colour.option}
            onChoose={colour.choose}
            sizes={OUTSIDE}
          />
        </div>
      </section>

      {interior && seats.option && (
        <section aria-labelledby="interior" className="theme-dark py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <h2 id="interior" className={`${sectionTitle} scroll-mt-10`}>
              Then take a seat
            </h2>
            <p className="mt-2 text-lg text-muted">{seats.option.name}</p>
          </div>
          {/* The picture fades into the black, like the banner. */}
          <div className="mx-auto mt-8 max-w-[100rem] mask-t-from-88% mask-b-from-75% min-[100rem]:mask-x-from-88%">
            <LayeredPicture
              base={model.images.interior}
              layers={seats.layers}
              alt={`Inside the ${carName} with ${seats.option.name}`}
              sizes={INSIDE}
            />
          </div>
          <div className="mx-auto mt-8 max-w-6xl px-6">
            <div className="lg:max-w-2xl">
              <SampleChoice
                legend={`${interior.name} of the ${model.name}`}
                options={interior.options}
                chosen={seats.option}
                onChoose={seats.choose}
                sizes={INSIDE}
              />
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto grid max-w-6xl gap-x-20 gap-y-16 px-6 py-16 md:py-24 lg:grid-cols-2">
        {children}
        <section aria-labelledby="price">
          <h2 id="price" className={`${sectionTitle} scroll-mt-10`}>
            Your {model.name} so far
          </h2>
          <dl className="mt-8">
            <PriceRow label={carName} price={formatPrice(base)} />
            {lines.map(({ category, option }) => (
              <PriceRow
                key={option.id}
                label={option.name}
                detail={category.name}
                price={optionPrice(option.price)}
              />
            ))}
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 pt-5">
              <dt className="font-medium">Total price</dt>
              <dd className="text-3xl font-semibold tracking-[-0.03em]">{formatPrice(total)}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <ButtonLink href={href} prefetch onClick={() => keepChoices(href, selections)}>
              Configure {model.name}
            </ButtonLink>
            <p className="text-sm text-muted">No account needed until you save.</p>
          </div>
        </section>
      </div>
    </>
  );
}

const sectionTitle = "text-3xl font-semibold tracking-[-0.03em] sm:text-4xl";

function PriceRow({ label, detail, price }: { label: string; detail?: string; price: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
      <dt>
        {label}
        {detail && <span className="block text-sm text-muted">{detail}</span>}
      </dt>
      <dd className="whitespace-nowrap">{price}</dd>
    </div>
  );
}

/** The chosen option and the pictures to draw for it. */
function useChoice<T extends CatalogOption | null>(first: () => T) {
  const [option, setOption] = useState(first);
  // Stays under the new picture while that fades in, so the car never flashes back to the base.
  const [previous, setPrevious] = useState<string>();
  return {
    option,
    layers: [previous, option?.layer].filter((src): src is string => !!src),
    choose(next: T) {
      setPrevious(option?.layer);
      setOption(next);
    },
  };
}
