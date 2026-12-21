import { createStore } from "zustand/vanilla";

import type { CatalogModel } from "@/lib/catalog-types";
import {
  resolveSelections,
  selectOption,
  toggleOption,
  type Selections,
} from "@/lib/pricing/selections";

export type ConfiguratorState = {
  model: CatalogModel;
  selections: Selections;
  /** Chooses an option in a single-choice category. `null` means None. */
  select: (categoryId: string, optionId: string | null) => void;
  /** Ticks or unticks an option in a multiple-choice category. */
  toggle: (categoryId: string, optionId: string) => void;
  /** Goes back to the choices the store started with. */
  reset: () => void;
  /** Replaces all choices, for example the ones kept while the user logged in. */
  load: (selections: Selections) => void;
};

export type ConfiguratorStore = ReturnType<typeof createConfiguratorStore>;

/**
 * One store per configurator on the page, so customers never share choices on the server.
 * `saved` is a configuration to edit (#44); without it the model's defaults are chosen.
 */
export function createConfiguratorStore(model: CatalogModel, saved?: Selections) {
  const initial = resolveSelections(model, saved);
  const findCategory = (id: string) => model.optionCategories.find((c) => c.id === id);

  return createStore<ConfiguratorState>()((set) => ({
    model,
    selections: initial,
    select: (categoryId, optionId) =>
      set((state) => {
        const category = findCategory(categoryId);
        return category ? { selections: selectOption(state.selections, category, optionId) } : {};
      }),
    toggle: (categoryId, optionId) =>
      set((state) => {
        const category = findCategory(categoryId);
        return category ? { selections: toggleOption(state.selections, category, optionId) } : {};
      }),
    reset: () => set({ selections: initial }),
    load: (selections) => set({ selections: resolveSelections(model, selections) }),
  }));
}
