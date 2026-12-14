import Link from "next/link";
import type { ComponentProps } from "react";

import { buttonStyles, type ButtonVariant } from "./button";

type Props = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** A link styled as a pill button. */
export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return <Link className={`${buttonStyles[variant]} ${className}`} {...props} />;
}
