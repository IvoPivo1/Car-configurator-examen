import type { CSSProperties } from "react";

import type { Theme } from "@/lib/validation/catalog";

/** CSS variables that give everything inside an element the brand's colours. */
export function brandStyle(theme: Theme): CSSProperties {
  return {
    "--brand-primary": theme.primary,
    "--brand-on-primary": theme.onPrimary,
    "--brand-accent": theme.accent,
    "--brand-on-accent": theme.onAccent,
  } as CSSProperties;
}
