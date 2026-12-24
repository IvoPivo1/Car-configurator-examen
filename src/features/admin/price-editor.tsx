"use client";

import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { controlStyles } from "@/components/ui/field";

import { savePricesAction, type ActionState, type CarRef } from "./actions";

/** A price that was changed but not saved, and the saved price it was changed from. */
type Draft = { value: string; from: number };

const PriceContext = createContext<{
  formId: string;
  drafts: Record<string, Draft>;
  errors: Partial<Record<string, string>>;
  pending: boolean;
  change: (optionId: string, draft: Draft) => void;
} | null>(null);

const inputId = (formId: string, optionId: string) => `${formId}-${optionId}`;

const idle: ActionState = { status: "idle", at: 0 };

/**
 * Lets the admin change every price in the list inside it and save them together.
 * `prices` are the saved prices by option id.
 */
export function PriceEditor({
  car,
  prices,
  children,
}: {
  car: CarRef;
  prices: Record<string, number>;
  children: ReactNode;
}) {
  const formId = useId();
  const [allDrafts, setAllDrafts] = useState<Record<string, Draft>>({});
  const [justSaved, setJustSaved] = useState(false);

  // A change is dropped when its option is gone, or its price was saved some other way since.
  const drafts = Object.fromEntries(
    Object.entries(allDrafts).filter(
      ([id, { value, from }]) => prices[id] === from && value !== String(from),
    ),
  );
  const changed = Object.keys(drafts);
  const count = changed.length;

  function finish() {
    // The buttons disappear. If one was pressed, focus goes to the price that was changed last.
    const last = changed.at(-1);
    if (last && document.activeElement?.closest("form")?.id === formId) {
      document.getElementById(inputId(formId, last))?.focus();
    }
    setAllDrafts({});
  }

  const [state, save, pending] = useActionState(
    async (_previous: ActionState, values: Record<string, string>) => {
      const result = await savePricesAction(car, values);
      if (result.status === "saved") {
        // Together with the new prices from the server, so the old ones don't flash by.
        startTransition(() => {
          finish();
          setJustSaved(true);
        });
      }
      return result;
    },
    idle,
  );

  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 5000);
    return () => clearTimeout(timer);
  }, [justSaved]);

  // The browser asks first if someone closes or reloads the page with unsaved prices.
  useEffect(() => {
    if (count === 0) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [count]);

  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  const visible = count > 0 || justSaved;

  return (
    <PriceContext
      value={{
        formId,
        drafts,
        errors,
        pending,
        change: (id, draft) => {
          setJustSaved(false);
          setAllDrafts({ ...drafts, [id]: draft });
        },
      }}
    >
      {/* The scroll margin keeps a focused field clear of the bar at the bottom. */}
      <div className="[&_:is(a,button,input)]:scroll-mb-32">{children}</div>
      <div
        className={
          visible
            ? "sticky bottom-0 z-10 -mx-6 mt-6 border-t border-line bg-background px-6 py-4"
            : ""
        }
      >
        <form
          id={formId}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (pending || count === 0) return;
            const values = Object.fromEntries(changed.map((id) => [id, drafts[id]!.value]));
            startTransition(() => save(values));
          }}
        >
          {/* Always in the page, so screen readers announce the text when it appears. */}
          <p role="status" className="font-medium">
            {count > 0 && `${count} ${count === 1 ? "price" : "prices"} changed, not saved yet`}
            {count === 0 && justSaved && "The prices are saved."}
          </p>
          {count > 0 && (
            <div className="flex gap-3">
              <Button variant="secondary" onClick={finish}>
                Undo
              </Button>
              <Button type="submit" aria-disabled={pending}>
                {pending ? "Saving…" : "Save prices"}
              </Button>
            </div>
          )}
        </form>
        <p role="alert" className="mt-3 text-sm font-medium text-error empty:hidden">
          {count > 0 && state.status === "error" && state.message}
        </p>
      </div>
    </PriceContext>
  );
}

/** The price of one option, as a field that belongs to the `PriceEditor` around it. */
export function PriceInput({
  optionId,
  name,
  price,
}: {
  optionId: string;
  name: string;
  price: number;
}) {
  const editor = useContext(PriceContext);
  if (!editor) throw new Error("PriceInput must be used inside <PriceEditor>");
  const { formId, drafts, errors, pending, change } = editor;

  const id = inputId(formId, optionId);
  const draft = drafts[optionId];
  const error = draft && errors[optionId];

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          id={id}
          form={formId}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          required
          readOnly={pending}
          aria-label={`Price of ${name} in kr`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={draft?.value ?? price}
          onChange={(event) => change(optionId, { value: event.target.value, from: price })}
          className={`${controlStyles(error)} mt-0! w-28! text-right`}
        />
        <span aria-hidden="true" className="text-sm text-muted">
          kr
        </span>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
