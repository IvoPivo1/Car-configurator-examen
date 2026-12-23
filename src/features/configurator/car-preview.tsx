"use client";

import Image, { getImageProps } from "next/image";
import { useState } from "react";
import { preload } from "react-dom";

import type { CatalogModelSummary } from "@/lib/catalog-types";

import { usePrice } from "./store-context";

export type CarView = "exterior" | "interior";

const views: { value: CarView; label: string; alt: string }[] = [
  { value: "exterior", label: "Exterior", alt: "outside" },
  { value: "interior", label: "Interior", alt: "inside" },
];

// Every picture of a car has the same size (the renders are 1600 × 640), so the layers line up.
export const WIDTH = 1600;
export const HEIGHT = 640;
// 640px is the picture column on large screens; below that it is at most max-w-2xl (672px).
const SIZES = "(min-width: 1024px) 640px, (min-width: 720px) 672px, 100vw";
// Higher than the default 75: the renders are already compressed, and car edges go soft.
export const QUALITY = 90;

/** Starts loading an option's picture before it is chosen, so it shows at once. */
export function preloadLayer(src: string, sizes = SIZES) {
  const { props } = getImageProps({
    src,
    alt: "",
    width: WIDTH,
    height: HEIGHT,
    sizes,
    quality: QUALITY,
  });
  preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes });
}

/**
 * The car picture with a switch between outside and inside. Options with their own picture
 * are drawn on top of the base picture, in category order.
 */
export function CarPreview({
  carName,
  images,
  view,
  onViewChange,
}: {
  carName: string;
  images: CatalogModelSummary["images"];
  view: CarView;
  onViewChange: (view: CarView) => void;
}) {
  const { lines } = usePrice();
  // A missing picture is left out, so the rest of the car still shows.
  const [failed, setFailed] = useState<string[]>([]);

  const shown = lines.filter(({ category }) => category.view === view);
  const layers = shown
    .map(({ option }) => option.layer)
    .filter((src): src is string => !!src && !failed.includes(src));
  const described = shown.map(({ option }) => option.name).join(", ");
  const viewAlt = views.find((v) => v.value === view)?.alt;

  return (
    // No panel behind the car: the renders have see-through backgrounds and sit on the page.
    <div>
      <div
        role="group"
        aria-label="Car view"
        className="mx-auto flex w-fit rounded-full bg-stage p-1"
      >
        {views.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => onViewChange(value)}
            className="h-9 rounded-full px-4 text-sm font-medium text-foreground transition-colors aria-pressed:bg-brand aria-pressed:text-on-brand"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="relative mx-auto mt-3 w-full max-w-2xl overflow-hidden rounded-xl md:mt-4 lg:max-w-none">
        <Image
          // A new element per view, so the old picture never shows with the new description.
          key={view}
          src={images[view]}
          alt={`${carName} seen from ${viewAlt}${described ? `: ${described}` : ""}`}
          width={WIDTH}
          height={HEIGHT}
          preload={view === "exterior"}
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
            loading="eager"
            onError={() => setFailed((list) => [...list, src])}
            className="absolute inset-0 h-full w-full motion-safe:animate-[fade-in_200ms_ease-out]"
          />
        ))}
      </div>
    </div>
  );
}
