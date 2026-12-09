import type { ReactNode } from "react";

/** Shared layout for the 404 and error pages. */
export function ErrorMessage({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <section
      aria-labelledby="error-title"
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-24"
    >
      <p className="text-sm font-medium text-muted">{eyebrow}</p>
      <h1
        id="error-title"
        className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl"
      >
        {title}
      </h1>
      <div className="mt-5 max-w-xl text-lg leading-8 text-muted">{children}</div>
      <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
    </section>
  );
}
