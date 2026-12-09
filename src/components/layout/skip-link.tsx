/** First focusable element on every page. Hidden until it receives keyboard focus. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-full bg-foreground px-4 py-2 text-sm font-medium text-inverse focus:not-sr-only focus:fixed focus:px-4 focus:py-2 focus:top-3 focus:left-3 focus:z-50"
    >
      Skip to content
    </a>
  );
}
