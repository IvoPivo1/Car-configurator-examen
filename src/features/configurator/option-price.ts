import { formatPrice } from "@/lib/format-price";

/** Price of an option as shown to people, e.g. "+ 9 500 kr" or "Included". */
export function optionPrice(price: number): string {
  return price === 0 ? "Included" : `+ ${formatPrice(price)}`;
}
