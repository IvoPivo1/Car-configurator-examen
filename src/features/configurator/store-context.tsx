"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";

import type { CatalogModel } from "@/lib/catalog-types";
import { calculatePrice, type Price } from "@/lib/pricing/calculate-price";
import type { Selections } from "@/lib/pricing/selections";

import { createConfiguratorStore, type ConfiguratorState, type ConfiguratorStore } from "./store";

const StoreContext = createContext<ConfiguratorStore | null>(null);

/** Gives the configurator inside it its own store. */
export function ConfiguratorProvider({
  model,
  saved,
  children,
}: {
  model: CatalogModel;
  saved?: Selections;
  children: ReactNode;
}) {
  // Created once per configurator. A new car gets a new provider (see the `key` where it is used).
  const [store] = useState(() => createConfiguratorStore(model, saved));
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

/** Reads from the configurator store. Only re-renders when the selected value changes. */
export function useConfigurator<T>(selector: (state: ConfiguratorState) => T): T {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useConfigurator must be used inside <ConfiguratorProvider>");
  return useStore(store, selector);
}

/** The chosen option ids in one category. */
export function useChosen(categoryId: string): string[] {
  return useConfigurator((state) => state.selections[categoryId]) ?? [];
}

/** Base price, chosen options and total for the current choices. */
export function usePrice(): Price {
  const model = useConfigurator((state) => state.model);
  const selections = useConfigurator((state) => state.selections);
  return calculatePrice(model, selections);
}
