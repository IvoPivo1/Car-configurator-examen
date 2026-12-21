import type { CatalogModel } from "@/lib/catalog-types";

/** A small model for tests: one required colour, optional wheels and extras. */
export const testModel: CatalogModel = {
  id: "test",
  slug: "test",
  name: "Test",
  tagline: "",
  basePrice: 400_000,
  specs: {},
  images: {
    main: { src: "/main.svg", alt: "Test car" },
    exterior: "/ext.svg",
    interior: "/int.svg",
  },
  optionCategories: [
    {
      id: "colour",
      name: "Colour",
      selection: "single",
      required: true,
      order: 1,
      view: "exterior",
      options: [
        { id: "white", name: "White", detail: "", price: 0, isDefault: true, order: 1 },
        { id: "grey", name: "Grey", detail: "", price: 9_500, isDefault: false, order: 2 },
      ],
    },
    {
      id: "wheels",
      name: "Wheels",
      selection: "single",
      required: false,
      order: 2,
      view: "exterior",
      options: [
        { id: "sport", name: "Sport", detail: "", price: 12_000, isDefault: false, order: 1 },
      ],
    },
    {
      id: "extras",
      name: "Extras",
      selection: "multiple",
      required: false,
      order: 3,
      view: "none",
      options: [
        { id: "tow", name: "Tow bar", detail: "", price: 9_900, isDefault: false, order: 1 },
        { id: "roof", name: "Roof", detail: "", price: 14_000, isDefault: true, order: 2 },
      ],
    },
  ],
};
