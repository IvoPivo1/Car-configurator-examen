/** Letters that don't come apart into a plain letter and an accent. */
const letters: Record<string, string> = {
  æ: "ae",
  œ: "oe",
  ø: "o",
  ß: "ss",
  đ: "d",
  ł: "l",
  þ: "th",
};

const MAX = 60;

/**
 * A web address made from a name: "Citroën ë-C4" becomes "citroen-e-c4". Empty if the name has no
 * letters or numbers that can be used, so the admin has to type one.
 */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[æœøßđłþ]/g, (letter) => letters[letter] ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, MAX)
    .replace(/-$/, "");
}
