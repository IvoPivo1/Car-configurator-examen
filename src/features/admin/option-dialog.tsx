"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceField, SelectField, TextField } from "@/components/ui/field";
import type { CatalogCategory, CatalogOption } from "@/lib/catalog-types";

import { ColourField } from "./colour-field";
import { DeleteSection } from "./delete-section";
import { DraftForm } from "./draft-form";
import { ImageField } from "./image-field";
import { positions } from "./positions";

/** Button that opens the form for a new option, or for an existing one when `option` is given. */
export function OptionDialog({
  category,
  option,
}: {
  category: CatalogCategory;
  option?: CatalogOption;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const count = category.options.length;
  const position = option ? category.options.findIndex((o) => o.id === option.id) + 1 : count + 1;

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-label={option ? `Edit ${option.name}` : `Add option to ${category.name}`}
      >
        {option ? "Edit" : "Add option"}
      </Button>
      {open && (
        <Dialog title={option ? `Edit ${option.name}` : `Add to ${category.name}`} onClose={close}>
          <DraftForm
            saveLabel="Save option"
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
                maxLength={80}
                defaultValue={option?.name}
              />
              <TextField
                label="Description"
                name="detail"
                maxLength={120}
                defaultValue={option?.detail}
                hint="A short line under the name, for example Metallic."
              />
              <TextField
                label="Extra price in kr"
                name="price"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                required
                defaultValue={option?.price ?? 0}
                hint="Added to the price of the car. 0 is shown as Included."
              />
              <ColourField name="colour" defaultValue={option?.colour} />
              {category.view !== "none" && (
                <ImageField
                  label="Picture of the car with this option"
                  name="layer"
                  currentSrc={option?.layer}
                  transparent
                  hint="Placed on top of the car picture, so use the same size and angle and a transparent background."
                />
              )}
              <SelectField label="Position in the list" name="order" defaultValue={position}>
                {positions(option ? count : count + 1)}
              </SelectField>
              <ChoiceField
                label="Chosen from the start"
                name="isDefault"
                defaultChecked={option?.isDefault}
                hint={
                  category.selection === "single"
                    ? "Replaces the option that is chosen from the start now."
                    : "Customers can still remove it."
                }
              />
            </div>
          </DraftForm>
          {option && (
            <DeleteSection
              label="Delete option"
              warning={`Delete ${option.name}? Customers can't choose it any more.`}
            />
          )}
        </Dialog>
      )}
    </>
  );
}
