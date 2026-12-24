"use client";

import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceField, SelectField, TextField } from "@/components/ui/field";
import type { CatalogCategory, CatalogOption } from "@/lib/catalog-types";

import { deleteOptionAction, saveOptionAction, type CarRef } from "./actions";
import { AdminForm } from "./admin-form";
import { ColourField } from "./colour-field";
import { DeleteSection } from "./delete-section";
import { ImageField } from "./image-field";
import { positions } from "./positions";

/** Button that opens the form for a new option, or for an existing one when `option` is given. */
export function OptionDialog({
  car,
  category,
  option,
}: {
  car: CarRef;
  category: CatalogCategory;
  option?: CatalogOption;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-label={option ? `Edit ${option.name}` : `Add with all details to ${category.name}`}
      >
        {option ? "Edit" : "Add with all details"}
      </Button>
      {open && (
        <Dialog title={option ? `Edit ${option.name}` : `Add to ${category.name}`} onClose={close}>
          <OptionForm car={car} category={category} option={option} onDone={close} />
          {option && (
            <DeleteSection
              label="Delete option"
              warning={`Delete ${option.name}? Customers can't choose it any more.`}
              onDelete={() => deleteOptionAction(car, category.id, option.id)}
              onDeleted={close}
            />
          )}
        </Dialog>
      )}
    </>
  );
}

function OptionForm({
  car,
  category,
  option,
  onDone,
}: {
  car: CarRef;
  category: CatalogCategory;
  option?: CatalogOption;
  onDone: () => void;
}) {
  const count = category.options.length;
  const position = option ? category.options.findIndex((o) => o.id === option.id) + 1 : count + 1;
  const single = category.selection === "single";

  return (
    <AdminForm
      action={saveOptionAction.bind(null, car, category.id, option?.id)}
      onSaved={onDone}
      saveLabel="Save option"
      actions={
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      }
    >
      {(errors) => (
        <div className="mt-6 grid gap-5">
          <TextField
            label="Name"
            name="name"
            required
            maxLength={80}
            defaultValue={option?.name}
            error={errors.name}
          />
          <TextField
            label="Description"
            name="detail"
            maxLength={120}
            defaultValue={option?.detail}
            hint="A short line under the name, for example Metallic."
            error={errors.detail}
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
            error={errors.price}
          />
          <ColourField name="colour" defaultValue={option?.colour} error={errors.colour} />
          {category.view !== "none" && (
            <ImageField
              label="Picture of the car with this option"
              name="layer"
              currentSrc={option?.layer}
              transparent
              hint="Drawn on top of the car picture, so use the same size with a see-through background. Screen readers hear the option name with the car picture, so it needs no description of its own."
              error={errors.layer}
            />
          )}
          <SelectField label="Position in the list" name="position" defaultValue={position}>
            {positions(option ? count : count + 1)}
          </SelectField>
          <div>
            <ChoiceField
              label="Chosen from the start"
              name="isDefault"
              defaultChecked={option?.isDefault}
              hint={
                single
                  ? "Replaces the option that is chosen from the start now."
                  : "Customers can still remove it."
              }
            />
            {errors.isDefault && (
              <p className="mt-1.5 ml-8 text-sm font-medium text-error">{errors.isDefault}</p>
            )}
          </div>
        </div>
      )}
    </AdminForm>
  );
}
