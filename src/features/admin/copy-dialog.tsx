"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceField, SelectField } from "@/components/ui/field";

import { copyCategoriesAction, type CarRef } from "./actions";
import { AdminForm } from "./admin-form";

/** A car that categories can be copied from. */
export type CopySource = {
  /** "brand/model" */
  ref: string;
  name: string;
  categories: {
    id: string;
    name: string;
    optionCount: number;
    /** How many of them this car doesn't have yet. */
    newCount: number;
  }[];
};

/** Button that opens a form for copying categories, with options and prices, from another car. */
export function CopyDialog({ car, sources }: { car: CarRef; sources: CopySource[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [ref, setRef] = useState(sources[0]?.ref);
  // The chosen car can be renamed or emptied by someone else in the meantime.
  const source = sources.find((s) => s.ref === ref) ?? sources[0];
  if (!source) return null;

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Copy from another car
      </Button>
      {open && (
        <Dialog title="Copy from another car" onClose={close}>
          <p className="mt-2 text-sm text-muted">
            Copies names, descriptions, prices and colours. Pictures stay behind, because they only
            fit the car they show.
          </p>
          <AdminForm
            action={copyCategoriesAction.bind(null, car)}
            onSaved={close}
            saveLabel="Copy"
            actions={
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
            }
          >
            {() => (
              <div className="mt-6 grid gap-6">
                <SelectField
                  label="Car"
                  name="car"
                  value={source.ref}
                  onChange={(event) => setRef(event.target.value)}
                >
                  {sources.map((s) => (
                    <option key={s.ref} value={s.ref}>
                      {s.name}
                    </option>
                  ))}
                </SelectField>
                {/* A new list for each car, so everything is ticked from the start. */}
                <fieldset key={source.ref}>
                  <legend className="text-sm font-medium">What to copy</legend>
                  <div className="mt-3 grid gap-3">
                    {source.categories.map(({ id, name, optionCount, newCount }) => (
                      <ChoiceField
                        key={id}
                        label={name}
                        name="category"
                        value={id}
                        defaultChecked
                        hint={copyHint(optionCount, newCount)}
                      />
                    ))}
                  </div>
                </fieldset>
              </div>
            )}
          </AdminForm>
        </Dialog>
      )}
    </>
  );
}

/** Options this car already has are left as they are, so say how many will be added. */
function copyHint(count: number, newCount: number): string {
  if (newCount === 0) return "This car already has all of these options";
  const options = `${count} ${count === 1 ? "option" : "options"}`;
  return newCount === count ? options : `${options}, ${newCount} new for this car`;
}
