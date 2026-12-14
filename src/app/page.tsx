import { BrandCard } from "@/components/brand-card";
import { CarSilhouette } from "@/components/car-silhouette";
import { ModelRow } from "@/components/model-row";
import { ButtonLink } from "@/components/ui/button-link";
import { brandStyle } from "@/lib/brand-style";
import { getBrands, getModelsByBrand } from "@/server/catalog";

const steps = [
  {
    title: "Choose a car",
    text: "Look at the pictures, price and specs, and pick the car that suits you.",
  },
  {
    title: "Make it yours",
    text: "Choose paint, wheels, interior and equipment, and see the car and price change as you go.",
  },
  {
    title: "Save and come back",
    text: "Create an account to save your configurations, edit them later or delete the ones you don't need.",
  },
];

const swatches = [
  { name: "Fjord Green", colour: "#2f5d50" },
  { name: "Arctic White", colour: "#edede8" },
  { name: "Graphite Grey", colour: "#4a4f55" },
  { name: "Midnight Blue", colour: "#1c2a4a" },
];

export default async function Home() {
  const brands = await getBrands();
  // With one brand there is nothing to choose between, so show its cars right away.
  const onlyBrand = brands.length === 1 ? brands[0] : null;
  const cars = onlyBrand ? await getModelsByBrand(onlyBrand.slug) : [];
  const onlyCar = cars.length === 1 ? cars[0] : null;

  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-16 md:py-24 lg:grid-cols-2"
      >
        <div className="motion-safe:animate-[fade-up_600ms_ease-out_both]">
          <p className="text-sm font-medium text-muted">Car configurator</p>
          <h1
            id="hero-heading"
            className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-6xl"
          >
            Design your next car, one choice at a time.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            Pick a car, choose paint, wheels and interior, and watch the price update as you go.
            Save your favourites and come back to them later.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            {onlyBrand && onlyCar ? (
              <ButtonLink href={`/${onlyBrand.slug}/${onlyCar.slug}/configure`} prefetch>
                Configure {onlyCar.name}
              </ButtonLink>
            ) : (
              <ButtonLink href="#cars">Choose a car</ButtonLink>
            )}
            <p className="text-sm text-muted">
              In beta: your choices don&apos;t change the price yet, and you can&apos;t save a car.
            </p>
          </div>
        </div>

        <figure className="rounded-3xl border border-line p-3">
          <div className="rounded-2xl bg-stage px-6 pt-14 pb-8">
            <CarSilhouette className="w-full text-[#2f5d50]" />
          </div>
          <div aria-hidden="true" className="grid gap-6 px-3 pt-6 pb-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-muted">Paint · Fjord Green</p>
              <div className="mt-3 flex gap-3">
                {swatches.map((swatch, i) => (
                  <span
                    key={swatch.name}
                    className={`size-7 rounded-full border border-black/10 ${i === 0 ? "ring-2 ring-foreground ring-offset-2" : ""}`}
                    style={{ backgroundColor: swatch.colour }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-muted">Wheels</p>
              <div className="mt-3 inline-flex rounded-full bg-stage p-1">
                {['19"', '20"', '21"'].map((size, i) => (
                  <span
                    key={size}
                    className={`rounded-full px-3 py-1 text-sm ${i === 1 ? "bg-foreground text-inverse" : "text-muted"}`}
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <figcaption className="mx-3 mt-3 border-t border-line pt-4 pb-1 text-sm text-muted">
            Preview of the configurator. Not interactive yet.
          </figcaption>
        </figure>
      </section>

      <section
        id="cars"
        aria-labelledby="cars-heading"
        className="scroll-mt-6 border-t border-line"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <h2 id="cars-heading" className="text-3xl font-semibold tracking-[-0.03em]">
            {onlyBrand ? "Cars" : "Choose a brand"}
          </h2>
          {onlyBrand ? (
            <ul style={brandStyle(onlyBrand.theme)} className="mt-10 grid gap-16">
              {cars.map((car) => (
                <li key={car.slug}>
                  <ModelRow brandSlug={onlyBrand.slug} model={car} headingLevel="h3" />
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {brands.map((brand) => (
                <li key={brand.slug}>
                  <BrandCard brand={brand} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="steps-heading"
        className="scroll-mt-6 border-t border-line"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <h2 id="steps-heading" className="text-3xl font-semibold tracking-[-0.03em]">
            How it will work
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl bg-stage p-6">
                <span
                  aria-hidden="true"
                  className="flex size-8 items-center justify-center rounded-full bg-background font-mono text-sm"
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 font-semibold">{step.title}</h3>
                <p className="mt-2 leading-7 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
