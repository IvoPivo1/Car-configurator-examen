/** Formats a whole-number price in NOK, e.g. 459900 -> "459 900 kr". */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("nb-NO", {
    style: "currency",
    currency: "NOK",
    maximumFractionDigits: 0,
  }).format(amount);
}
