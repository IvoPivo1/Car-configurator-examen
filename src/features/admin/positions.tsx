/** Numbered `<option>`s for choosing a place in a list. */
export function positions(count: number) {
  return Array.from({ length: count }, (_, i) => (
    <option key={i} value={i + 1}>
      {i + 1}
    </option>
  ));
}
