"use client";

import { ChoiceField, TextField } from "@/components/ui/field";
import type { AdminBrand } from "@/lib/catalog-types";

import { saveBrandAction } from "./actions";
import { AdminForm } from "./admin-form";
import { ColourField } from "./colour-field";
import { ImageField } from "./image-field";

const colours = [
  {
    name: "primary",
    label: "Button colour",
    hint: "Buttons and chosen options. It must stand out from the white page.",
  },
  { name: "onPrimary", label: "Text on buttons", hint: "Usually white or very dark." },
  { name: "accent", label: "Picture background", hint: "Behind the car pictures in lists." },
  { name: "onAccent", label: "Text on the picture background", hint: "Usually very dark." },
] as const;

/** Form for a new brand, or for an existing one when `brand` is given. */
export function BrandForm({ brand }: { brand?: AdminBrand }) {
  return (
    <AdminForm
      action={saveBrandAction.bind(null, brand?.slug)}
      saveLabel={brand ? "Save brand" : "Add brand"}
      savedMessage="The brand is saved."
      className="max-w-3xl"
    >
      {(errors) => (
        <div className="grid gap-12">
          <fieldset className="min-w-0">
            <legend className="text-xl font-semibold tracking-[-0.02em]">About the brand</legend>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <TextField
                label="Name"
                name="name"
                required
                maxLength={60}
                defaultValue={brand?.name}
                error={errors.name}
              />
              <TextField
                label="Web address"
                name="slug"
                required
                maxLength={60}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Small letters, numbers and dashes"
                defaultValue={brand?.slug}
                hint="The first part of the link to its cars. Small letters, numbers and dashes."
                error={errors.slug}
              />
              <div className="sm:col-span-2">
                <TextField
                  label="Short description"
                  name="description"
                  maxLength={300}
                  defaultValue={brand?.description}
                  hint="Shown on the brand's page."
                  error={errors.description}
                />
              </div>
              <ImageField
                label="Logo"
                name="logo"
                required
                transparent
                currentSrc={brand?.logo.src}
                hint="Square, with a see-through background."
                error={errors.logo}
              />
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-xl font-semibold tracking-[-0.02em]">Colours</legend>
            <p className="mt-1 text-sm text-muted">
              Text must be easy to read on its colour, so the contrast is checked when you save.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {colours.map(({ name, label, hint }) => (
                <ColourField
                  key={name}
                  name={name}
                  label={label}
                  hint={hint}
                  required
                  defaultValue={brand?.theme[name]}
                  error={errors[name]}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-xl font-semibold tracking-[-0.02em]">Who can see it</legend>
            <div className="mt-5">
              <ChoiceField
                label="Show this brand to customers"
                name="published"
                defaultChecked={brand?.published}
                hint="Its cars are only shown when the brand is shown too."
              />
            </div>
          </fieldset>
        </div>
      )}
    </AdminForm>
  );
}
