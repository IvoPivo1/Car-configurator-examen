import type { CarRef } from "./actions";

/**
 * Id of a category's heading on the options page, so other parts can move focus to it. It has
 * the car in it, because Next.js keeps the previous page hidden in the document.
 */
export const categoryHeadingId = (car: CarRef, step: number) =>
  `category-${car.brand}-${car.model}-${step}`;
