"use client";

import { useEffect } from "react";

import "./globals.css";

/**
 * Replaces the root layout when it crashes, so it renders its own <html> and <body>.
 * It cannot use the header, footer or Geist font from the layout.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        <title>Something went wrong · ConfigAuto</title>
        <main
          id="main"
          className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-24"
        >
          <p className="text-sm font-medium text-muted">ConfigAuto</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            Something went wrong.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            The site could not be loaded. Try again, or come back in a few minutes.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-inverse"
            >
              Try again
            </button>
            {/* A plain link on purpose: a full page load resets the broken app. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-medium"
            >
              Go to the front page
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
