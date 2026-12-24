"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import type { CategorySuggestion } from "@/lib/admin/suggestions";

import { addCategoriesAction, type ActionState, type CarRef } from "./actions";
import { categoryHeadingId } from "./category-heading";

const idle: ActionState = { status: "idle", at: 0 };

/** Ready-made categories to tick and add together. `children` are the other ways to add one. */
export function AddCategories({
  car,
  suggestions,
  stepCount,
  children,
}: {
  car: CarRef;
  /** Only the ones the car doesn't have yet. */
  suggestions: CategorySuggestion[];
  /** How many categories the car has now. */
  stepCount: number;
  children: ReactNode;
}) {
  const { brand, model } = car;
  const formId = useId();
  const [ticked, setTicked] = useState<string[]>(() =>
    stepCount === 0 ? suggestions.filter((s) => s.starter).map((s) => s.name) : [],
  );
  const chosen = suggestions.map((s) => s.name).filter((name) => ticked.includes(name));

  // The new categories appear above, so focus moves to the first one when it is in the page.
  const firstNewStep = useRef<number>(null);
  useEffect(() => {
    if (firstNewStep.current === null || stepCount < firstNewStep.current) return;
    document.getElementById(categoryHeadingId({ brand, model }, firstNewStep.current))?.focus();
    firstNewStep.current = null;
  }, [brand, model, stepCount]);

  const [state, add, pending] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await addCategoriesAction(car, previous, formData);
      if (result.status === "saved") startTransition(() => setTicked([]));
      else firstNewStep.current = null;
      return result;
    },
    idle,
  );

  return (
    <div>
      {/* The other buttons open dialogs with their own forms, so they can't be inside this one. */}
      <form
        id={formId}
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          firstNewStep.current = stepCount + 1;
          const formData = new FormData(event.currentTarget);
          startTransition(() => add(formData));
        }}
      >
        {suggestions.length > 0 && (
          <fieldset>
            <legend className="text-sm text-muted">
              Tick what customers can change on this car.
            </legend>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {suggestions.map(({ name }) => (
                <label
                  key={name}
                  className="flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-line bg-background px-4 text-sm font-medium transition hover:border-muted has-checked:border-brand has-checked:ring-1 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus"
                >
                  <input
                    type="checkbox"
                    name="category"
                    value={name}
                    checked={ticked.includes(name)}
                    onChange={(event) =>
                      setTicked(
                        event.target.checked ? [...chosen, name] : chosen.filter((n) => n !== name),
                      )
                    }
                    className="size-4 accent-brand focus-visible:outline-none!"
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </form>
      <div className="mt-6 flex flex-wrap gap-3">
        {suggestions.length > 0 && (
          <Button type="submit" form={formId} aria-disabled={pending}>
            {pending ? "Adding…" : addLabel(chosen.length)}
          </Button>
        )}
        {children}
      </div>
      <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">
        {state.status === "error" && state.message}
      </p>
    </div>
  );
}

function addLabel(count: number): string {
  if (count === 0) return "Add categories";
  return count === 1 ? "Add 1 category" : `Add ${count} categories`;
}
