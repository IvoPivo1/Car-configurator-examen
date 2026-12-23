import Image from "next/image";

import { BrandCard } from "@/components/brand-card";
import { ModelRow } from "@/components/model-row";
import { ButtonLink } from "@/components/ui/button-link";
import { ShowcaseCar } from "@/features/configurator/showcase-car";
import { brandStyle } from "@/lib/brand-style";
import { pickShowcaseCar } from "@/lib/showcase-car";
import { getBrands, getModelsByBrand, getPublishedCars } from "@/server/catalog";

// Imported, so its address changes with the picture and browsers never show an old one.
import banner from "../../public/home-banner.webp";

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

export default async function Home() {
  const [brands, publishedCars] = await Promise.all([getBrands(), getPublishedCars()]);
  const showcase = pickShowcaseCar(publishedCars);
  // With one brand there is nothing to choose between, so show its cars right away.
  const onlyBrand = brands.length === 1 ? brands[0] : null;
  const cars = onlyBrand ? await getModelsByBrand(onlyBrand.slug) : [];
  // With one car in total, the showcase already shows it.
  const showList = !showcase || publishedCars.length > 1;

  return (
    <>
      <section
        aria-labelledby="hero-heading"
        // White buttons on the black banner.
        className="relative isolate flex min-h-[min(44rem,calc(100svh-4rem))] overflow-hidden bg-black text-white [--brand-on-primary:black] [--brand-primary:white]"
      >
        {/* Only sets the mood. The picture ends in black, so it blends into the banner. */}
        <Image
          src={banner}
          alt=""
          preload
          sizes="(min-width: 1280px) 100vw, 1200px"
          // The standard 75 makes dark areas and fine edges blurry.
          quality={90}
          className="absolute inset-x-0 bottom-0 -z-10 h-[56%] w-full object-cover object-[85%_50%] lg:h-[78%] lg:object-right xl:h-full"
        />
        <div className="mx-auto w-full max-w-6xl px-6 pt-12 pb-72 md:pt-20 xl:self-center xl:py-20">
          <h1
            id="hero-heading"
            className="max-w-xl text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-6xl"
          >
            Design your next car, one choice at a time.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-white/80">
            Choose paint, wheels and interior, and watch the price update as you go.
          </p>
          <ButtonLink href={showcase ? "#colour" : "#cars"} className="mt-8">
            {showcase ? "Pick a colour" : "Choose a car"}
          </ButtonLink>
        </div>
      </section>

      {showcase && (
        <section
          // The Cars link in the header goes here when there is no list.
          id={showList ? undefined : "cars"}
          aria-labelledby="colour"
          className="mx-auto w-full max-w-6xl px-6 py-16 md:py-24"
        >
          <h2 id="colour" className="scroll-mt-10 text-3xl font-semibold tracking-[-0.03em]">
            Start with the colour
          </h2>
          <ShowcaseCar brand={showcase.brand} model={showcase.model} category={showcase.category} />
        </section>
      )}

      {showList && (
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
                    <BrandCard
                      brand={brand}
                      car={publishedCars.find((car) => car.brand.slug === brand.slug)?.model}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section
        id="how-it-works"
        aria-labelledby="steps-heading"
        className="scroll-mt-6 border-t border-line"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <h2 id="steps-heading" className="text-3xl font-semibold tracking-[-0.03em]">
            How it works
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
