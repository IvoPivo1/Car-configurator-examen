"use client";

import type { ReactNode } from "react";

import { ChoiceField, SelectField, TextField } from "@/components/ui/field";
import type { AdminCar } from "@/lib/catalog-types";

import { saveCarAction } from "./actions";
import { AdminForm } from "./admin-form";
import { ImageField } from "./image-field";

/** Form for a new car, or for an existing one when `car` is given. */
export function CarForm({
  brands,
  brandSlug,
  car,
}: {
  brands: { slug: string; name: string }[];
  brandSlug?: string;
  car?: AdminCar;
}) {
  const ref = car && brandSlug ? { brand: brandSlug, model: car.slug } : undefined;

  return (
    <AdminForm
      action={saveCarAction.bind(null, ref)}
      saveLabel={car ? "Save car" : "Add car"}
      savedMessage="The car is saved."
      className="max-w-3xl"
    >
      {(errors) => (
        <div className="grid gap-12">
          <Group title="About the car">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label="Name"
                name="name"
                required
                maxLength={60}
                defaultValue={car?.name}
                error={errors.name}
              />
              <SelectField label="Brand" name="brand" defaultValue={brandSlug} error={errors.brand}>
                {brands.map((brand) => (
                  <option key={brand.slug} value={brand.slug}>
                    {brand.name}
                  </option>
                ))}
              </SelectField>
              <TextField
                label="Short description"
                name="tagline"
                maxLength={120}
                defaultValue={car?.tagline}
                error={errors.tagline}
                hint="Shown under the name, for example Electric SUV."
              />
              <TextField
                label="Web address"
                name="slug"
                required
                maxLength={60}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Small letters, numbers and dashes"
                defaultValue={car?.slug}
                error={errors.slug}
                hint="The last part of the link to the car. Small letters, numbers and dashes."
              />
              <TextField
                label="Price without options in kr"
                name="basePrice"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                required
                defaultValue={car?.basePrice}
                error={errors.basePrice}
              />
            </div>
          </Group>

          <Group title="Specs" text="Customers only see the ones you fill in.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label="Range"
                name="range"
                maxLength={40}
                defaultValue={car?.specs.range}
                error={errors.range}
              />
              <TextField
                label="0â€“100 km/h"
                name="acceleration"
                maxLength={40}
                defaultValue={car?.specs.acceleration}
                error={errors.acceleration}
              />
              <TextField
                label="Power"
                name="power"
                maxLength={40}
                defaultValue={car?.specs.power}
                error={errors.power}
              />
              <TextField
                label="Seats"
                name="seats"
                type="number"
                inputMode="numeric"
                min={1}
                max={9}
                defaultValue={car?.specs.seats}
                error={errors.seats}
              />
            </div>
          </Group>

          <Group
            title="Pictures"
            text="Use the same size and angle for the outside picture here and in the options."
          >
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
              <ImageField
                label="Outside"
                name="exterior"
                required
                currentSrc={car?.images.exterior}
                error={errors.exterior}
              />
              <ImageField
                label="Inside"
                name="interior"
                required
                currentSrc={car?.images.interior}
                error={errors.interior}
              />
              <ImageField
                label="Picture in the car list"
                name="main"
                required
                currentSrc={car?.images.main.src}
                error={errors.main}
              />
              <TextField
                label="Describe the picture in the car list"
                name="mainAlt"
                required
                maxLength={200}
                defaultValue={car?.images.main.alt}
                error={errors.mainAlt}
                hint="Read aloud to people who can't see the picture."
              />
            </div>
          </Group>

          <Group title="Who can see it">
            <ChoiceField
              label="Show this car to customers"
              name="published"
              defaultChecked={car?.published}
              hint="Leave this off until the options are ready. Customers only see it when its brand is shown too."
            />
          </Group>
        </div>
      )}
    </AdminForm>
  );
}

function Group({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xl font-semibold tracking-[-0.02em]">{title}</legend>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      <div className="mt-5">{children}</div>
    </fieldset>
  );
}
