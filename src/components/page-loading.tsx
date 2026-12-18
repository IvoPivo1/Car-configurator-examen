/**
 * Shown at once while a page that reads the database or the login loads, so a click
 * never looks like it did nothing. Screen readers hear `label`; the grey blocks are
 * only a hint of the page that is coming.
 */
export function PageLoading({
  label,
  width = "wide",
  padded = true,
}: {
  label: string;
  /** "narrow" for the login and register column. */
  width?: "wide" | "narrow";
  /** False inside the admin panel, which already has its own padding. */
  padded?: boolean;
}) {
  const box = padded
    ? `mx-auto w-full px-6 py-12 md:py-16 ${width === "narrow" ? "max-w-md md:py-20" : "max-w-6xl"}`
    : "w-full";

  return (
    <div role="status" className={box}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-10 w-2/3 max-w-sm rounded-lg bg-stage" />
        <div className="mt-4 h-5 w-full max-w-md rounded-md bg-stage" />
        <div className="mt-10 h-48 w-full rounded-2xl bg-stage" />
      </div>
    </div>
  );
}
