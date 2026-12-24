"use client";

import { startTransition, useActionState, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { unusedOptionSuggestions } from "@/lib/admin/suggestions";
import type { CatalogCategory } from "@/lib/catalog-types";

import { saveOptionAction, type ActionState, type CarRef } from "./actions";

const idle: ActionState = { status: "idle", at: 0 };

/**
 * One row that adds an option with a name and a price, without opening a form. A suggestion
 * fills in the name and colour, never the price.
 */
export function QuickOption({ car, category }: { car: CarRef; category: CatalogCategory }) {
  const id = useId();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [colour, setColour] = useState("");
  const [added, setAdded] = useState<string>();
  const nameRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);

  const suggestions = unusedOptionSuggestions(category);
  const usesColours = [...suggestions, ...category.options].some((option) => option.colour);

  const [state, add, pending] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await saveOptionAction(car, category.id, undefined, previous, formData);
      if (result.status === "saved") {
        // Ready for the next one.
        startTransition(() => {
          setAdded(String(formData.get("name")).trim());
          setName("");
          setPrice("");
          setColour("");
        });
        nameRef.current?.focus();
      }
      return result;
    },
    idle,
  );

  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  const otherError =
    state.status === "error" && !errors.name && !errors.price ? state.message : undefined;

  return (
    <div>
      {suggestions.length > 0 && (
        <div className="mb-5">
          <p id={`${id}-suggestions`} className="text-sm text-muted">
            Suggestions
          </p>
          <ul aria-labelledby={`${id}-suggestions`} className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <li key={suggestion.name}>
                <button
                  type="button"
                  onClick={() => {
                    if (pending) return;
                    setName(suggestion.name);
                    setColour(suggestion.colour ?? "");
                    priceRef.current?.focus();
                  }}
                  className="flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-sm font-medium transition hover:bg-stage"
                >
                  {suggestion.colour ? (
                    <span
                      aria-hidden="true"
                      className="size-4 rounded-full border border-black/15"
                      style={{ backgroundColor: suggestion.colour }}
                    />
                  ) : (
                    <span aria-hidden="true">+</span>
                  )}
                  {suggestion.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <form
        aria-label={`Add an option to ${category.name}`}
        className="flex flex-wrap items-start gap-x-2 gap-y-4 sm:gap-x-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          setAdded(undefined);
          const formData = new FormData(event.currentTarget);
          startTransition(() => add(formData));
        }}
      >
        <div className="min-w-full flex-1 sm:min-w-44">
          <TextField
            ref={nameRef}
            label="New option"
            name="name"
            required
            maxLength={80}
            readOnly={pending}
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={errors.name}
          />
        </div>
        {/* Narrow enough to keep the price, colour and button on one row at 320 px. */}
        <div className="w-[5.5rem] min-[360px]:w-32">
          <TextField
            ref={priceRef}
            label="Price in kr"
            name="price"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            required
            readOnly={pending}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            error={errors.price}
          />
        </div>
        {usesColours && (
          <div>
            <label htmlFor={`${id}-colour`} className="block text-sm font-medium">
              Colour
            </label>
            <input
              id={`${id}-colour`}
              type="color"
              value={colour || "#ffffff"}
              onChange={(event) => setColour(event.target.value)}
              className="mt-1.5 block h-11 w-14 cursor-pointer rounded-lg border border-muted bg-background p-1"
            />
          </div>
        )}
        {/* A colour field always has a value, so this one says if a colour was chosen. */}
        <input type="hidden" name="colour" value={colour} />
        <input type="hidden" name="position" value={category.options.length + 1} />
        <Button type="submit" aria-disabled={pending} className="mt-[1.625rem]">
          Add
        </Button>
      </form>
      <p role="alert" className="mt-3 text-sm font-medium text-error empty:hidden">
        {otherError}
      </p>
      <p role="status" className="sr-only">
        {added && `${added} is added.`}
      </p>
    </div>
  );
}
