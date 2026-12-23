"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import type { CatalogCategory, CatalogModel } from "@/lib/catalog-types";
import { formatPrice } from "@/lib/format-price";
import { calculatePrice } from "@/lib/pricing/calculate-price";
import { defaultSelections, selectOption } from "@/lib/pricing/selections";

import { HEIGHT, preloadLayer, QUALITY, WIDTH } from "./car-preview";
import { keepChoices } from "./kept-choices";

const SIZES = "(min-width: 1152px) 1104px, 100vw";

/** A car on the home page that can be painted right there. The chosen colour follows along. */
export function ShowcaseCar({
  brand,
  model,
  category,
}: {
  brand: { slug: string; name: string };
  model: CatalogModel;
  /** The colour category. Every option has a colour and a picture. */
  category: CatalogCategory;
}) {
  const name = useId();
  // Not the standard colour, so it is clear from the start that the car can be changed.
  const [colour, setColour] = useState(
    () => category.options.find((o) => !o.isDefault) ?? category.options[0],
  );
  // Stays under the new colour while that fades in, so the car never flashes white.
  const [previous, setPrevious] = useState<string>();

  const selections = selectOption(defaultSelections(model), category, colour.id);
  const { total } = calculatePrice(model, selections);
  const href = `/${brand.slug}/${model.slug}/configure`;
  const layers = [previous, colour.layer].filter((src): src is string => !!src);

  return (
    <div>
      <div className="relative -mx-6 lg:mx-0">
        <Image
          src={model.images.exterior}
          alt={`${brand.name} ${model.name} in ${colour.name}`}
          width={WIDTH}
          height={HEIGHT}
          sizes={SIZES}
          quality={QUALITY}
          className="h-auto w-full"
        />
        {layers.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            width={WIDTH}
            height={HEIGHT}
            sizes={SIZES}
            quality={QUALITY}
            className="absolute inset-0 h-full w-full motion-safe:animate-[fade-in_300ms_ease-out]"
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <fieldset>
          <legend className="font-medium">
            {brand.name} {model.name}
            <span className="block text-sm font-normal text-muted">{colour.name}</span>
          </legend>
          <div className="mt-4 flex flex-wrap gap-4">
            {category.options.map((option) => (
              <input
                key={option.id}
                type="radio"
                name={name}
                aria-label={option.name}
                checked={option.id === colour.id}
                onChange={() => {
                  setPrevious(colour.layer);
                  setColour(option);
                }}
                onPointerEnter={() => preloadLayer(option.layer!, SIZES)}
                onFocus={() => preloadLayer(option.layer!, SIZES)}
                style={{ backgroundColor: option.colour }}
                className="size-10 cursor-pointer appearance-none rounded-full border border-muted ring-offset-3 ring-offset-background forced-color-adjust-none checked:ring-2 checked:ring-foreground focus-visible:outline-offset-6"
              />
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="text-xl font-semibold whitespace-nowrap">{formatPrice(total)}</p>
          <ButtonLink href={href} prefetch onClick={() => keepChoices(href, selections)}>
            Configure {model.name}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
