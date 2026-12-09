import Link from "next/link";
import type { ComponentProps } from "react";

const styles = {
  primary: "bg-brand text-on-brand hover:opacity-90",
  secondary: "border border-line bg-background text-foreground hover:bg-stage",
} as const;

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof styles };

/** A link styled as a pill button. */
export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return (
    <Link
      className={`inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
