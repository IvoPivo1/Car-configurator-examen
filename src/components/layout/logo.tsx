import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-md">
      <span
        aria-hidden="true"
        className="flex size-7 items-center justify-center rounded-lg bg-foreground text-xs font-semibold text-inverse"
      >
        C
      </span>
      <span className="text-[15px] font-semibold tracking-tight">ConfigAuto</span>
    </Link>
  );
}
