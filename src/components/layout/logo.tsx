import Image from "next/image";
import Link from "next/link";

/** The wordmark. `inverted` is for black backgrounds. */
export function Logo({ alt, inverted = false }: { alt: string; inverted?: boolean }) {
  return (
    // Both logos are loaded straight away: the header is on every page, and it is the same file.
    <Image
      src="/configauto-logo.svg"
      alt={alt}
      width={1621}
      height={258}
      loading="eager"
      className={`h-5 w-auto sm:h-6 ${inverted ? "invert" : ""}`}
    />
  );
}

/** The wordmark as a link to the home page, for the header. */
export function LogoLink({ inverted }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center rounded-md">
      <Logo alt="ConfigAuto" inverted={inverted} />
    </Link>
  );
}
