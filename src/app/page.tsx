import { CarSilhouette } from "@/components/car-silhouette";

const steps = [
  {
    title: "Choose a brand and model",
    text: "Start with a brand you like and pick the model that suits you.",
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

const swatches = ["#7aa7ff", "#e8e8e3", "#2b2f36", "#b4302a"];

export default function Home() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <p className="text-lg font-semibold tracking-tight">ConfigAuto</p>
          <p className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium tracking-wide text-accent uppercase">
            Beta
          </p>
        </div>
      </header>

      <main className="flex-1">
        <section
          aria-labelledby="hero-heading"
          className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:py-24 lg:grid-cols-2"
        >
          <div className="motion-safe:animate-[fade-up_600ms_ease-out_both]">
            <p className="text-sm font-medium tracking-wide text-accent uppercase">
              Car configurator
            </p>
            <h1
              id="hero-heading"
              className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
            >
              Design your next car, one choice at a time.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Pick a brand and model, choose paint, wheels and interior, and watch the price update
              as you go. Save your favourites and come back to them later.
            </p>
            <p className="mt-8 inline-flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm">
              <span aria-hidden="true" className="relative flex size-2.5">
                <span className="absolute inline-flex size-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
              </span>
              We&apos;re building it now. The configurator opens soon.
            </p>
          </div>

          <figure className="rounded-2xl border border-border bg-surface p-6 shadow-2xl shadow-black/40">
            <div className="rounded-xl bg-[radial-gradient(ellipse_at_top,#1f2a3d,#0b0d10_70%)] px-4 pt-10 pb-4">
              <CarSilhouette className="w-full text-accent" />
            </div>
            <div aria-hidden="true" className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium tracking-wide text-muted uppercase">Paint</p>
                <div className="mt-3 flex gap-3">
                  {swatches.map((colour, i) => (
                    <span
                      key={colour}
                      className={`size-8 rounded-full border border-white/15 ${i === 0 ? "ring-2 ring-accent ring-offset-2 ring-offset-surface" : ""}`}
                      style={{ backgroundColor: colour }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium tracking-wide text-muted uppercase">Wheels</p>
                <div className="mt-3 flex gap-2">
                  {['18"', '19"', '20"'].map((size, i) => (
                    <span
                      key={size}
                      className={`rounded-md border px-3 py-1.5 text-sm ${i === 1 ? "border-accent text-accent" : "border-border text-muted"}`}
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <figcaption className="mt-6 border-t border-border pt-4 text-sm text-muted">
              Preview of the configurator. Not interactive yet.
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="steps-heading" className="border-t border-border">
          <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
            <h2 id="steps-heading" className="text-2xl font-semibold tracking-tight">
              How it will work
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title} className="rounded-xl border border-border bg-surface p-6">
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-full bg-accent/15 font-mono text-sm text-accent"
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-2 leading-7 text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted">
          ConfigAuto is in beta. Features and design may change.
        </div>
      </footer>
    </>
  );
}
