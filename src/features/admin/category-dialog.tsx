"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceField, SelectField, TextField } from "@/components/ui/field";
import type { CatalogCategory } from "@/lib/catalog-types";

import { DeleteSection } from "./delete-section";
import { DraftForm } from "./draft-form";
import { positions } from "./positions";

/** Button that opens the form for a new category, or for an existing one when `category` is given. */
export function CategoryDialog({
  step,
  stepCount,
  category,
}: {
  /** The category's place in the configurator, starting at 1. */
  step: number;
  stepCount: number;
  category?: CatalogCategory;
}) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState(category?.selection ?? "single");

  function openDialog() {
    setSelection(category?.selection ?? "single");
    setOpen(true);
  }
  const close = () => setOpen(false);

  return (
    <>
      <Button
        variant="secondary"
        onClick={openDialog}
        aria-label={category && `Edit category ${category.name}`}
      >
        {category ? "Edit category" : "Add category"}
      </Button>
      {open && (
        <Dialog title={category ? `Edit ${category.name}` : "Add category"} onClose={close}>
          <DraftForm
            saveLabel="Save category"
            actions={
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
            }
          >
            <div className="mt-6 grid gap-5">
              <TextField
                label="Name"
                name="name"
                required
                maxLength={60}
                defaultValue={category?.name}
                hint="The step customers see, for example Colour or Wheels."
              />
              <fieldset>
                <legend className="text-sm font-medium">How many can customers choose?</legend>
                <div className="mt-3 grid gap-3">
                  <ChoiceField
                    type="radio"
                    label="One"
                    hint="For example one colour."
                    name="selection"
                    value="single"
                    checked={selection === "single"}
                    onChange={() => setSelection("single")}
                  />
                  <ChoiceField
                    type="radio"
                    label="Several"
                    hint="For example extra equipment."
                    name="selection"
                    value="multiple"
                    checked={selection === "multiple"}
                    onChange={() => setSelection("multiple")}
                  />
                </div>
              </fieldset>
              {selection === "single" && (
                <ChoiceField
                  label="Customers must choose one"
                  name="required"
                  defaultChecked={category?.required ?? true}
                  hint="If not, they can also choose None."
                />
              )}
              <SelectField
                label="Picture to show in this step"
                name="view"
                defaultValue={category?.view ?? "exterior"}
              >
                <option value="exterior">Outside of the car</option>
                <option value="interior">Inside of the car</option>
                <option value="none">Keep the picture from the step before</option>
              </SelectField>
              <SelectField label="Step number" name="order" defaultValue={step}>
                {positions(stepCount)}
              </SelectField>
            </div>
          </DraftForm>
          {category && (
            <DeleteSection
              label="Delete category"
              warning={`Delete ${category.name} and everything in it? The step disappears from the configurator.`}
            />
          )}
        </Dialog>
      )}
    </>
  );
}
