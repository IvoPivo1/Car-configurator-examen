import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center rounded-md">
      {/* The header is on every page, so load the logo straight away instead of lazily. */}
      <Image
        src="/configauto-logo.svg"
        alt="ConfigAuto"
        width={1621}
        height={258}
        loading="eager"
        className="h-5 w-auto sm:h-6"
      />
    </Link>
  );
}
