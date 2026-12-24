import type { OptionCategory } from "@/lib/validation/catalog";

import { sameName } from "./names";

/*
 * Ready-made categories and options for the admin panel, so a company doesn't start with an
 * empty page. They only fill in names, rules and colour samples. Prices are always typed by the
 * admin, so nothing is given away for free by mistake.
 */

export type OptionSuggestion = { name: string; colour?: string };

export type CategorySuggestion = Pick<
  OptionCategory,
  "name" | "selection" | "required" | "view"
> & {
  /** Other words for the same thing, so a car with "Rims" isn't offered "Wheels" too. */
  aliases?: string[];
  /** Ticked from the start for a car without categories. */
  starter?: boolean;
  options: OptionSuggestion[];
};

/** One of these must be chosen, like a colour. */
const chooseOne = { selection: "single", required: true } as const;
/** Any number of these, like extra equipment. */
const chooseSeveral = { selection: "multiple", required: false, view: "none" } as const;

const named = (...names: string[]): OptionSuggestion[] => names.map((name) => ({ name }));

/** In the order customers usually go through them: the car, its outside, its inside, the rest. */
export const categorySuggestions: CategorySuggestion[] = [
  {
    name: "Motor and battery",
    aliases: ["Motor", "Battery", "Engine", "Drivetrain", "Powertrain"],
    ...chooseOne,
    view: "none",
    options: named("Standard range", "Long range", "All-wheel drive", "Performance"),
  },
  {
    name: "Colour",
    aliases: ["Color", "Colours", "Paint", "Exterior colour"],
    starter: true,
    ...chooseOne,
    view: "exterior",
    options: [
      { name: "White", colour: "#F2F2F0" },
      { name: "Black", colour: "#141416" },
      { name: "Grey", colour: "#5A5F66" },
      { name: "Silver", colour: "#C4C8CC" },
      { name: "Blue", colour: "#1F3A6E" },
      { name: "Red", colour: "#A3201D" },
      { name: "Green", colour: "#2F5D50" },
    ],
  },
  {
    name: "Wheels",
    aliases: ["Wheel", "Rims"],
    starter: true,
    ...chooseOne,
    view: "exterior",
    options: named("18-inch", "19-inch", "20-inch", "21-inch"),
  },
  {
    name: "Roof",
    ...chooseOne,
    view: "exterior",
    options: named("Same colour as the car", "Black roof", "Panoramic roof"),
  },
  {
    name: "Lights",
    aliases: ["Headlights"],
    ...chooseOne,
    view: "exterior",
    options: named("LED headlights", "Matrix LED headlights"),
  },
  {
    name: "Interior",
    aliases: ["Upholstery", "Interior colour"],
    starter: true,
    ...chooseOne,
    view: "interior",
    options: [
      { name: "Black fabric", colour: "#232325" },
      { name: "Black leather", colour: "#1A1A1B" },
      { name: "Brown leather", colour: "#8B5A3C" },
      { name: "Beige leather", colour: "#D8CBB8" },
      { name: "Light grey wool", colour: "#C9C8C4" },
    ],
  },
  {
    name: "Seats",
    ...chooseOne,
    view: "interior",
    options: named("Standard seats", "Comfort seats", "Sport seats"),
  },
  {
    name: "Decor",
    aliases: ["Trim", "Interior trim"],
    ...chooseOne,
    view: "interior",
    options: named("Aluminium", "Light wood", "Dark wood", "Carbon fibre"),
  },
  {
    name: "Driver assistance",
    aliases: ["Assistance", "Safety"],
    ...chooseSeveral,
    options: named(
      "Adaptive cruise control",
      "Lane keeping aid",
      "Blind spot warning",
      "Parking assistance",
      "360° camera",
      "Head-up display",
    ),
  },
  {
    name: "Charging",
    ...chooseSeveral,
    options: named("Charging cable", "Home charger", "Faster on-board charger"),
  },
  {
    name: "Packages",
    aliases: ["Package", "Packs"],
    ...chooseSeveral,
    options: named("Winter package", "Comfort package", "Sport package", "Technology package"),
  },
  {
    name: "Extras",
    aliases: ["Extra equipment", "Equipment", "Accessories"],
    starter: true,
    ...chooseSeveral,
    options: named(
      "Tow bar",
      "Roof rails",
      "Premium sound",
      "Heat pump",
      "Winter wheels",
      "Heated steering wheel",
    ),
  },
];

/** The ready-made category with this name, or with this as another word for it. */
export const findSuggestion = (name: string): CategorySuggestion | undefined =>
  categorySuggestions.find((s) => [s.name, ...(s.aliases ?? [])].some((n) => sameName(n, name)));

/** Ready-made categories the car doesn't have yet. */
export function unusedCategorySuggestions(categories: { name: string }[]): CategorySuggestion[] {
  const used = new Set(categories.map((category) => findSuggestion(category.name)));
  return categorySuggestions.filter((suggestion) => !used.has(suggestion));
}

/** Ready-made options the category doesn't have yet. */
export function unusedOptionSuggestions(category: {
  name: string;
  options: { name: string }[];
}): OptionSuggestion[] {
  const suggested = findSuggestion(category.name)?.options ?? [];
  return suggested.filter((s) => !category.options.some((option) => sameName(option.name, s.name)));
}
