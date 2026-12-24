import type { AdminBrand, AdminCar } from "@/lib/catalog-types";

/*
 * What a car still needs before customers can see it. A hidden car can be saved without pictures;
 * it then gets neutral drawings, so the admin can add options and try the car right away.
 */

export const carPictures = ["exterior", "interior", "main"] as const;
export type CarPicture = (typeof carPictures)[number];

export const STAND_IN: Record<CarPicture, string> = {
  exterior: "/cars/stand-in/exterior.svg",
  interior: "/cars/stand-in/interior.svg",
  main: "/cars/stand-in/exterior.svg",
};

export const isStandIn = (src: string) => Object.values(STAND_IN).includes(src);

/** The pictures the admin still has to add. */
export const missingPictures = (images: AdminCar["images"]): CarPicture[] =>
  carPictures.filter((name) => isStandIn(name === "main" ? images.main.src : images[name]));

/** Checks the car form: which pictures and description it needs to be saved like this. */
export function pictureErrors({
  hasPicture,
  mainAlt,
  published,
}: {
  /** The pictures the car has after saving, not counting stand-ins. */
  hasPicture: CarPicture[];
  mainAlt: string;
  published: boolean;
}): Partial<Record<CarPicture | "mainAlt", string>> {
  const errors: Partial<Record<CarPicture | "mainAlt", string>> = {};
  if (published) {
    for (const name of carPictures) {
      if (hasPicture.includes(name)) continue;
      errors[name] = "Add this picture before you show the car to customers.";
    }
  }
  if (hasPicture.includes("main") && !mainAlt) errors.mainAlt = "Describe the picture";
  return errors;
}

export type Missing = {
  text: string;
  /** Where the admin can fix it. */
  page: "options" | "details" | "brand";
  /** The car can't be shown to customers without it. The others are advice. */
  required: boolean;
};

const pictureNames: Record<CarPicture, string> = {
  exterior: "outside picture",
  interior: "inside picture",
  main: "picture in the car list",
};

/** What is left to do before customers see the car, most important first. */
export function whatIsMissing(
  brand: Pick<AdminBrand, "name" | "published">,
  car: AdminCar,
): Missing[] {
  const missing: Missing[] = missingPictures(car.images).map((name) => ({
    text: `Add the ${pictureNames[name]}.`,
    page: "details",
    required: true,
  }));
  const advise = (page: Missing["page"], text: string) =>
    missing.push({ text, page, required: false });

  const filled = car.optionCategories.filter((category) => category.options.length > 0);
  if (filled.length === 0) {
    advise("options", "Customers can't change anything yet. Add options.");
  } else {
    for (const category of car.optionCategories) {
      if (category.options.length === 0) {
        advise("options", `${category.name} has no options, so customers don't see it.`);
      }
    }
  }

  for (const category of filled) {
    if (category.view === "none") continue;
    // The base picture already shows what is chosen from the start.
    const count = category.options.filter((o) => !o.layer && !o.isDefault).length;
    if (count === 0) continue;
    advise(
      "options",
      count === 1
        ? `1 option in ${category.name} has no picture, so the car looks the same when it is chosen.`
        : `${count} options in ${category.name} have no picture, so the car looks the same when they are chosen.`,
    );
  }

  if (car.basePrice === 0) advise("details", "The car costs 0 kr.");
  if (!brand.published) {
    advise("brand", `${brand.name} is hidden, so its cars are hidden too. Show the brand.`);
  }
  return missing;
}
