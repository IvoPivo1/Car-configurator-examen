import type { ComponentProps } from "react";

const base =
  "inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition";

/** Pill button looks, shared by `<Button>` and `<ButtonLink>`. */
export const buttonStyles = {
  primary: `${base} bg-brand text-on-brand hover:opacity-90`,
  secondary: `${base} border border-line bg-background text-foreground hover:bg-stage`,
  danger: `${base} border border-error bg-background text-error hover:bg-error-soft`,
} as const;

export type ButtonVariant = keyof typeof buttonStyles;

type Props = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", type = "button", className = "", ...props }: Props) {
  return <button type={type} className={`${buttonStyles[variant]} ${className}`} {...props} />;
}
