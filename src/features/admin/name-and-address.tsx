"use client";

import { useState } from "react";

import { TextField } from "@/components/ui/field";
import { slugify } from "@/lib/admin/slug";

/**
 * Name and web address. For something new, the address is made from the name until the admin
 * types one. An existing address never changes by itself, because people may have linked to it.
 */
export function NameAndAddress({
  name,
  slug: savedSlug,
  hint,
  errors,
}: {
  name?: string;
  slug?: string;
  hint: string;
  errors: Partial<Record<string, string>>;
}) {
  const [slug, setSlug] = useState(savedSlug ?? "");
  const [typed, setTyped] = useState(savedSlug !== undefined);

  return (
    <>
      <TextField
        label="Name"
        name="name"
        required
        maxLength={60}
        defaultValue={name}
        onChange={(event) => {
          if (!typed) setSlug(slugify(event.target.value));
        }}
        error={errors.name}
      />
      <TextField
        label="Web address"
        name="slug"
        required
        maxLength={60}
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        title="Small letters, numbers and dashes"
        value={slug}
        onChange={(event) => {
          setSlug(event.target.value);
          // An emptied field follows the name again.
          setTyped(event.target.value !== "");
        }}
        hint={hint}
        error={errors.slug}
      />
    </>
  );
}
