import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import { optionCategorySchema, type Option, type OptionCategory } from "@/lib/validation/catalog";

import {
  deleteCategory,
  deleteOption,
  saveCategory,
  saveOption,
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
