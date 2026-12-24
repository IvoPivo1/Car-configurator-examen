import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import { optionCategorySchema, type Option, type OptionCategory } from "@/lib/validation/catalog";

import {
  addSuggestedCategories,
  copyCategories,
  deleteCategory,
  deleteOption,
  saveCategory,
  saveOption,
  savePrices,
  type EditResult,
  type OptionFields,
} from "./category-edits";

function option(name: string, order: number, extra: Partial<Option> = {}): Option {
  return { _id: new ObjectId(), name, detail: "", price: 0, isDefault: false, order, ...extra };
}

function paint(): OptionCategory {
  return {
    _id: new ObjectId(),
    name: "Colour",
    selection: "single",
    required: true,
    view: "exterior",
    order: 0,
    options: [
      option("White", 0, { isDefault: true, colour: "#FFFFFF" }),
      option("Green", 1, { price: 12000, layer: "/cars/green.png" }),
    ],
  };
}

function extras(): OptionCategory {
  return {
    _id: new ObjectId(),
    name: "Extras",
    selection: "multiple",
    required: false,
    view: "none",
    order: 1,
    options: [option("Tow bar", 0), option("Roof box", 1)],
  };
}

const id = (doc: { _id: ObjectId }) => doc._id.toHexString();

function categoriesOf(result: EditResult): OptionCategory[] {
  if (!result.ok) throw new Error(`Expected ok, got: ${result.message}`);
  // Everything the functions return must still pass the database schema.
  for (const category of result.categories) optionCategorySchema.parse(category);
  return result.categories;
}

const newOption: OptionFields = {
  name: "Blue",
  detail: "Metallic",
  price: 9000,
  isDefault: false,
  position: 3,
};

describe("saveCategory", () => {
  const fields = {
    name: "Wheels",
    selection: "single",
    required: true,
    view: "exterior",
    position: 1,
  } as const;

  it("adds an empty category at the chosen step and renumbers the rest", () => {
    const result = categoriesOf(saveCategory([paint(), extras()], fields));
    expect(result.map((c) => [c.name, c.order])).toEqual([
      ["Wheels", 0],
      ["Colour", 1],
      ["Extras", 2],
    ]);
    expect(result[0].options).toEqual([]);
  });

  it("edits a category and keeps its id and options", () => {
    const colour = paint();
    const result = categoriesOf(
      saveCategory([colour, extras()], { ...fields, name: "Paint", position: 2 }, id(colour)),
    );
    expect(result.map((c) => c.name)).toEqual(["Extras", "Paint"]);
    expect(result[1]._id).toEqual(colour._id);
    expect(result[1].options).toHaveLength(2);
  });

  it("rejects a name that another category already has, ignoring case", () => {
    expect(saveCategory([paint(), extras()], { ...fields, name: "extras" })).toMatchObject({
      ok: false,
      field: "name",
    });
  });

  it("lets a category keep its own name", () => {
    const colour = paint();
    expect(saveCategory([colour], { ...fields, name: "Colour" }, id(colour)).ok).toBe(true);
  });

  it("makes multiple-choice categories optional", () => {
    const [category] = categoriesOf(saveCategory([], { ...fields, selection: "multiple" }));
    expect(category.required).toBe(false);
  });

  it("picks a default when a category becomes required", () => {
    const optional = { ...extras(), selection: "single" as const };
    const [category] = categoriesOf(saveCategory([optional], fields, id(optional)));
    expect(category.options.map((o) => o.isDefault)).toEqual([true, false]);
  });

  it("fails for a category that is gone", () => {
    expect(saveCategory([paint()], fields, new ObjectId().toHexString()).ok).toBe(false);
  });
});

describe("deleteCategory", () => {
  it("removes it and renumbers the rest", () => {
    const colour = paint();
    const result = categoriesOf(deleteCategory([colour, extras()], id(colour)));
    expect(result.map((c) => [c.name, c.order])).toEqual([["Extras", 0]]);
  });
});

describe("saveOption", () => {
  it("adds an option at the end", () => {
    const colour = paint();
    const [category] = categoriesOf(saveOption([colour], id(colour), newOption));
    expect(category.options.map((o) => [o.name, o.order])).toEqual([
      ["White", 0],
      ["Green", 1],
      ["Blue", 2],
    ]);
  });

  it("makes the new default the only default in a single-choice category", () => {
    const colour = paint();
    const [category] = categoriesOf(
      saveOption([colour], id(colour), { ...newOption, isDefault: true }),
    );
    expect(category.options.filter((o) => o.isDefault).map((o) => o.name)).toEqual(["Blue"]);
  });

  it("allows several defaults in a multiple-choice category", () => {
    const category = extras();
    const first = category.options[0];
    let result = categoriesOf(
      saveOption([category], id(category), { ...newOption, isDefault: true }),
    );
    result = categoriesOf(
      saveOption(result, id(category), { ...first, position: 1, isDefault: true }, id(first)),
    );
    expect(result[0].options.filter((o) => o.isDefault)).toHaveLength(2);
  });

  it("does not let the only default of a required category be unticked", () => {
    const colour = paint();
    const white = colour.options[0];
    expect(
      saveOption([colour], id(colour), { ...white, position: 1, isDefault: false }, id(white)),
    ).toMatchObject({ ok: false, field: "isDefault" });
  });

  it("keeps the picture and removes a cleared colour when editing", () => {
    const colour = paint();
    const green = colour.options[1];
    const [category] = categoriesOf(
      saveOption(
        [colour],
        id(colour),
        { ...newOption, name: "Dark green", position: 1 },
        id(green),
      ),
    );
    const edited = category.options[0];
    expect(edited).toMatchObject({ name: "Dark green", layer: "/cars/green.png", order: 0 });
    expect(edited._id).toEqual(green._id);
    expect("colour" in category.options[1]).toBe(true);
    expect("colour" in edited).toBe(false);
  });

  it("replaces the picture when a new one was uploaded", () => {
    const colour = paint();
    const green = colour.options[1];
    const uploaded = "https://abc.public.blob.vercel-storage.com/options/green-x1.png";
    const [category] = categoriesOf(
      saveOption(
        [colour],
        id(colour),
        { ...newOption, name: "Green", position: 2, layer: uploaded },
        id(green),
      ),
    );
    expect(category.options[1]).toMatchObject({ name: "Green", layer: uploaded });
  });

  it("rejects a name that is already used in the category", () => {
    const colour = paint();
    expect(saveOption([colour], id(colour), { ...newOption, name: " green " })).toMatchObject({
      ok: false,
      field: "name",
    });
  });
});

describe("deleteOption", () => {
  it("chooses another default when the default option is deleted", () => {
    const colour = paint();
    const [category] = categoriesOf(deleteOption([colour], id(colour), id(colour.options[0])));
    expect(category.options.map((o) => [o.name, o.order, o.isDefault])).toEqual([
      ["Green", 0, true],
    ]);
  });

  it("can delete the last option of a required category", () => {
    const colour = { ...paint(), options: [option("White", 0, { isDefault: true })] };
    const [category] = categoriesOf(deleteOption([colour], id(colour), id(colour.options[0])));
    expect(category.options).toEqual([]);
  });

  it("fails for an option that is gone", () => {
    const colour = paint();
    expect(deleteOption([colour], id(colour), new ObjectId().toHexString()).ok).toBe(false);
  });
});

const names = (list: { name: string }[]) => list.map((item) => item.name);

describe("addSuggestedCategories", () => {
  it("adds the chosen categories after the others, with their rules and no options", () => {
    const car = [paint()];
    const result = categoriesOf(addSuggestedCategories(car, ["Extras", "Wheels"]));
    expect(names(result)).toEqual(["Colour", "Wheels", "Extras"]);
    expect(result.map((c) => c.order)).toEqual([0, 1, 2]);
    expect(result[1]).toMatchObject({
      selection: "single",
      required: true,
      view: "exterior",
      options: [],
    });
    expect(result[2]).toMatchObject({ selection: "multiple", required: false, view: "none" });
    expect(result[0]).toEqual(car[0]);
  });

  it("skips what the car already has, also under another name", () => {
    const rims = { ...paint(), name: "Rims" };
    const result = categoriesOf(addSuggestedCategories([rims], ["Wheels", "Interior"]));
    expect(names(result)).toEqual(["Rims", "Interior"]);
  });

  it("refuses an empty choice and names that aren't on the list", () => {
    expect(addSuggestedCategories([], [])).toMatchObject({
      ok: false,
      message: "Choose at least one category.",
    });
    expect(addSuggestedCategories([], ["Wheels", "<script>"])).toMatchObject({ ok: false });
  });
});

describe("copyCategories", () => {
  it("copies names, rules, prices and colours, but no ids or pictures", () => {
    const colours = paint();
    colours.options[1]!.image = { src: "/swatch.png", alt: "" };
    const source = [colours, extras()];
    const before = structuredClone(names(source));

    const result = categoriesOf(copyCategories([], source, source.map(id)));
    expect(names(result)).toEqual(["Colour", "Extras"]);
    expect(names(source)).toEqual(before);
    expect(result[0]).toMatchObject({ selection: "single", required: true, view: "exterior" });

    const [white, green] = result[0]!.options;
    expect(white).toMatchObject({ name: "White", colour: "#FFFFFF", isDefault: true });
    expect(green).toMatchObject({ name: "Green", price: 12000 });
    expect(green).not.toHaveProperty("layer");
    expect(green).not.toHaveProperty("image");

    const oldIds = source.flatMap((c) => [id(c), ...c.options.map(id)]);
    for (const c of result) {
      expect(oldIds).not.toContain(id(c));
      for (const o of c.options) expect(oldIds).not.toContain(id(o));
    }
  });

  it("copies only the chosen categories", () => {
    const source = [paint(), extras()];
    const result = categoriesOf(copyCategories([], source, [id(source[1]!)]));
    expect(names(result)).toEqual(["Extras"]);
  });

  it("fills a category that was added but is still empty", () => {
    const empty = categoriesOf(addSuggestedCategories([], ["Colour", "Wheels"]));
    const source = [paint()];
    const result = categoriesOf(copyCategories(empty, source, source.map(id)));
    expect(names(result)).toEqual(["Colour", "Wheels"]);
    expect(id(result[0]!)).toBe(id(empty[0]!));
    expect(names(result[0]!.options)).toEqual(["White", "Green"]);
    expect(result[0]!.options.map((o) => o.isDefault)).toEqual([true, false]);
  });

  it("adds only the options that are missing, and keeps the car's own prices and default", () => {
    const own: OptionCategory = {
      ...paint(),
      required: false,
      options: [option("green", 0, { price: 500 }), option("Red", 1)],
    };
    const source = [paint()];
    const result = categoriesOf(copyCategories([own], source, source.map(id)));
    expect(names(result[0]!.options)).toEqual(["green", "Red", "White"]);
    expect(result[0]!.options.map((o) => o.price)).toEqual([500, 0, 0]);
    // White is chosen from the start on the other car, but this car already had its own rule.
    expect(result[0]!.options.map((o) => o.isDefault)).toEqual([false, false, false]);
    expect(result[0]!.options.map((o) => o.order)).toEqual([0, 1, 2]);
  });

  it("refuses an empty choice and categories that are gone", () => {
    expect(copyCategories([], [paint()], [])).toMatchObject({
      ok: false,
      message: "Choose at least one category.",
    });
    expect(copyCategories([], [paint()], [new ObjectId().toHexString()])).toMatchObject({
      ok: false,
    });
  });
});

describe("savePrices", () => {
  it("changes the given prices in several categories and nothing else", () => {
    const car = [paint(), extras()];
    const green = car[0]!.options[1]!;
    const towBar = car[1]!.options[0]!;
    const result = categoriesOf(savePrices(car, { [id(green)]: 15000, [id(towBar)]: 9900 }));
    expect(result.flatMap((c) => c.options.map((o) => o.price))).toEqual([0, 15000, 9900, 0]);
    expect(result[0]!.options[1]).toEqual({ ...green, price: 15000 });
  });

  it("changes nothing if one of the options is gone", () => {
    const car = [paint()];
    const result = savePrices(car, {
      [id(car[0]!.options[0]!)]: 100,
      [new ObjectId().toHexString()]: 200,
    });
    expect(result).toMatchObject({ ok: false });
  });
});
