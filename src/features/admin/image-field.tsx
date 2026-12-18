"use client";

import { useEffect, useId, useState } from "react";

import { describedBy, FieldMessages, type FieldError } from "@/components/ui/field";
import {
  allowedTypes,
  imageTypes,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
  typeList,
} from "@/lib/admin/images";

/** Picture upload with a preview of the current or newly chosen picture. */
export function ImageField({
  label,
  hint,
  name,
  currentSrc,
  required = false,
  transparent = false,
  error,
}: FieldError & {
  label: string;
  hint?: string;
  name: string;
  currentSrc?: string;
  required?: boolean;
  /** The picture needs a transparent background, which JPG can't have. */
  transparent?: boolean;
}) {
  const id = useId();
  const [chosenSrc, setChosenSrc] = useState<string | null>(null);

  // Frees the memory of the previous preview.
  useEffect(() => {
    if (!chosenSrc) return;
    return () => URL.revokeObjectURL(chosenSrc);
  }, [chosenSrc]);

  const src = chosenSrc ?? currentSrc;
  const fullHint = `${hint ? `${hint} ` : ""}${typeList(transparent)}, at most ${MAX_IMAGE_LABEL}.`;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <div className="mt-1.5 flex aspect-[5/2] items-center justify-center overflow-hidden rounded-lg bg-brand-accent">
        {src ? (
          // Local previews (blob: urls) can't go through next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="size-full object-contain" />
        ) : (
          <span className="text-sm text-on-brand-accent">No picture yet</span>
        )}
      </div>
      <input
        id={id}
        name={name}
        type="file"
        accept={allowedTypes(transparent)
          .map((type) => imageTypes[type].mime)
          .join(",")}
        required={required && !currentSrc}
        aria-describedby={describedBy(id, fullHint, error)}
        aria-invalid={error ? true : undefined}
        onChange={(event) => {
          const input = event.target;
          const file = input.files?.[0];
          // The server checks this too; here it saves sending a file that is too big.
          input.setCustomValidity(
            file && file.size > MAX_IMAGE_BYTES
              ? `The picture is too big. Use one under ${MAX_IMAGE_LABEL}.`
              : "",
          );
          setChosenSrc(file ? URL.createObjectURL(file) : null);
        }}
        className="mt-3 block w-full text-sm file:mr-3 file:h-9 file:cursor-pointer file:rounded-full file:border file:border-solid file:border-line file:bg-background file:px-4 file:text-sm file:font-medium file:text-foreground hover:file:bg-stage"
      />
      <FieldMessages id={id} hint={fullHint} error={error} />
    </div>
  );
}
