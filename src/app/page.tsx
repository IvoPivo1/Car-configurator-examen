import { BannerPicture } from "@/components/banner-picture";
import { BrandCard } from "@/components/brand-card";
import { ModelRow } from "@/components/model-row";
import { ButtonLink } from "@/components/ui/button-link";
import { HomeBuild } from "@/features/configurator/home-build";
import { brandStyle } from "@/lib/brand-style";
import { interiorChoice, pickShowcaseCar } from "@/lib/showcase-car";
import { getBrands, getModelsByBrand, getPublishedCars } from "@/server/catalog";

const steps = [
  {
    title: "Pick a car",
    text: "See the pictures, range and price of each one before you decide.",
  },
  {
    title: "Go through it one choice at a time",
    text: "Paint, wheels, interior and extras. The total price changes with every choice.",
  },
  {
    title: "Save it and come back",
    text: "With an account you can save several versions, compare them at home and change them later.",
  },
];

export default async function Home() {
  const [brands, publishedCars] = await Promise.all([getBrands(), getPublishedCars()]);
  const showcase = pickShowcaseCar(publishedCars);
  // With one brand there is nothing to choose between, so show its cars right away.
  const onlyBrand = brands.length === 1 ? brands[0] : null;
  const models = onlyBrand ? await getModelsByBrand(onlyBrand.slug) : [];
  // The showcase ends with a link to its car, so that car comes last in the list below it.
  const isShowcase = (slug: string) => slug === showcase?.model.slug;
  const cars = models.toSorted((a, b) => Number(isShowcase(a.slug)) - Number(isShowcase(b.slug)));
  // With one car in total, the showcase already shows it.
  const showList = !showcase || publishedCars.length > 1;

  return (
    <>
      <section
        aria-labelledby="hero-heading"
        // White buttons on the black banner.
        className="relative isolate flex min-h-[min(44rem,calc(100svh-4rem))] overflow-hidden bg-black text-white [--brand-on-primary:black] [--brand-primary:white]"
      >
        <BannerPicture className="h-[56%] lg:h-[78%] xl:h-full" />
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

      {/* The Cars link in the header goes here when there is no list. */}
      <div id={showList ? undefined : "cars"}>
        {showcase ? (
          <HomeBuild
            brand={showcase.brand}
            model={showcase.model}
            colours={showcase.category}
            interior={interiorChoice(showcase.model)}
          >
            <HowItWorks />
          </HomeBuild>
        ) : (
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
            <HowItWorks wide />
          </div>
        )}
      </div>

      {showList && (
        <section
          id="cars"
          aria-labelledby="cars-heading"
          className="scroll-mt-6 border-t border-line"
        >
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
            <h2 id="cars-heading" className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              {onlyBrand ? "All cars" : "Choose a brand"}
            </h2>
            {publishedCars.length === 0 ? (
              <p className="mt-4 text-lg text-muted">There are no cars to show right now.</p>
            ) : onlyBrand ? (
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
                      cars={publishedCars
                        .filter((car) => car.brand.slug === brand.slug)
                        .map((car) => car.model)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </>
  );
}

/** `wide` puts the steps next to each other, for when nothing else is beside them. */
function HowItWorks({ wide = false }: { wide?: boolean }) {
  return (
    <section id="how-it-works" aria-labelledby="steps-heading" className="scroll-mt-10">
      <h2 id="steps-heading" className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        How it works
      </h2>
      <ol className={`mt-8 grid gap-8 ${wide ? "md:grid-cols-3" : ""}`}>
        {steps.map((step, i) => (
          <li key={step.title} className="grid grid-cols-[2.5rem_1fr]">
            <span aria-hidden="true" className="text-lg font-medium text-muted">
              {i + 1}
            </span>
            <div>
              <h3 className="text-lg font-medium">{step.title}</h3>
              <p className="mt-1.5 max-w-md leading-7 text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
