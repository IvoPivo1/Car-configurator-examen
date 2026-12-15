import type { ChangeEventHandler } from "react";

import { optionPrice } from "./option-price";

type Props = {
  type: "radio" | "checkbox";
  /** Shared by all options in the category, so radios work as one group. */
  name: string;
  value: string;
  label: string;
  detail?: string;
  price: number;
  colour?: string;
  checked: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  /** Called when the option is pointed at or focused, before it is chosen. */
  onPreview?: () => void;
};

/** One selectable option. The native radio or checkbox shows the choice without relying on colour. */
export function OptionCard({
  type,
  name,
  value,
  label,
  detail,
  price,
  colour,
  checked,
  onChange,
  onPreview,
}: Props) {
  return (
    <label
      onPointerEnter={onPreview}
      className="flex cursor-pointer items-center gap-4 rounded-xl border border-line p-4 transition-colors hover:border-muted has-checked:border-brand has-checked:ring-1 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus"
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        onFocus={onPreview}
        // The scroll margins keep a focused option clear of the sticky car and price bar.
        className="size-5 shrink-0 scroll-mt-72 scroll-mb-32 accent-brand focus-visible:outline-none! lg:scroll-mt-8"
      />
      {colour && (
        <span
          aria-hidden="true"
          className="size-9 shrink-0 rounded-full border border-black/15"
          style={{ backgroundColor: colour }}
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
      </span>
      <span className="shrink-0 text-sm">{optionPrice(price)}</span>
    </label>
  );
}
