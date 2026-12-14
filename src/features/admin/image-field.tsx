"use client";

import { useEffect, useId, useState } from "react";

/** Picture upload with a preview of the current or newly chosen picture. */
export function ImageField({
  label,
  hint,
  name,
  currentSrc,
  required = false,
  transparent = false,
}: {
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
        accept={transparent ? "image/webp,image/png" : "image/webp,image/png,image/jpeg"}
        required={required && !currentSrc}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          setChosenSrc(file ? URL.createObjectURL(file) : null);
        }}
        className="mt-3 block w-full text-sm file:mr-3 file:h-9 file:cursor-pointer file:rounded-full file:border file:border-solid file:border-line file:bg-background file:px-4 file:text-sm file:font-medium file:text-foreground hover:file:bg-stage"
      />
      <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
        {hint && `${hint} `}
        {transparent ? "WebP or PNG." : "WebP, PNG or JPG."}
      </p>
    </div>
  );
}
