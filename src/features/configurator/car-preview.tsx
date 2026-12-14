import Image from "next/image";

import type { CatalogModelSummary } from "@/lib/catalog-types";

export type CarView = "exterior" | "interior";

const views: { value: CarView; label: string }[] = [
  { value: "exterior", label: "Exterior" },
  { value: "interior", label: "Interior" },
];

/** The car picture with a switch between outside and inside. */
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
  return (
    <div className="rounded-3xl bg-brand-accent p-3 md:p-6">
      <div
        role="group"
        aria-label="Car view"
        className="mx-auto flex w-fit rounded-full bg-background p-1"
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
      <Image
        // A new element per view, so the old picture never shows with the new alt text.
        key={view}
        src={images[view]}
        alt={`${carName}, ${view}`}
        width={600}
        height={240}
        preload={view === "exterior"}
        sizes="(min-width: 1024px) 640px, 100vw"
        className="mx-auto mt-3 h-auto w-full max-w-md rounded-xl md:mt-6 lg:my-10 lg:max-w-none"
      />
    </div>
  );
}
