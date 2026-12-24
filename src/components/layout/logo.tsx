import Image from "next/image";
import Link from "next/link";

/** The wordmark, linked to the home page. `inverted` is for black backgrounds. */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center rounded-md">
      {/* The header is on every page, so load the logo straight away instead of lazily. */}
      <Image
        src="/configauto-logo.svg"
        alt="ConfigAuto"
        width={1621}
        height={258}
        loading="eager"
        className={`h-5 w-auto sm:h-6 ${inverted ? "invert" : ""}`}
      />
    </Link>
  );
}
