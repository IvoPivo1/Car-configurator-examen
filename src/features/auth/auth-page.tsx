import type { ReactNode } from "react";

/** Narrow column with a heading, shared by the login and register pages. */
export function AuthPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md px-6 py-12 md:py-20">
      <h1 className="text-4xl font-semibold tracking-[-0.035em]">{title}</h1>
      <p className="mt-3 mb-10 text-lg leading-8 text-muted">{intro}</p>
      {children}
    </div>
  );
}
