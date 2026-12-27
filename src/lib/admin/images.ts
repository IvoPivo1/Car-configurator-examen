import type { Model, OptionCategory } from "@/lib/validation/catalog";

/*
 * Rules for pictures uploaded in the admin panel. The file type is read from the
 * first bytes of the file, not from its name or the type the browser sends, so a
 * renamed file (an SVG or HTML page called car.png) is never stored.
 */

/** Largest picture the admin can upload. next.config.ts allows a bit more for the rest of the form. */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_LABEL = "2 MB";

/**
 * All new pictures in one save together. Vercel refuses requests over 4.5 MB, and
 * next.config.ts allows 4 MB, which leaves room for the text fields.
 * shortcut: pictures go through the Server Action; upload from the browser to Blob if bigger ones are needed.
 */
export const MAX_FORM_PICTURES_BYTES = 3.5 * 1024 * 1024;
export const MAX_FORM_PICTURES_LABEL = "3.5 MB";

export const imageTypes = {
  webp: { mime: "image/webp", label: "WebP" },
  png: { mime: "image/png", label: "PNG" },
  jpg: { mime: "image/jpeg", label: "JPG" },
} as const;

export type ImageType = keyof typeof imageTypes;

/** JPG can't be see-through, so pictures drawn on top of the car must be WebP or PNG. */
export const allowedTypes = (transparent: boolean): ImageType[] =>
  transparent ? ["webp", "png"] : ["webp", "png", "jpg"];

/** "WebP or PNG" or "WebP, PNG or JPG". */
export function typeList(transparent: boolean): string {
  const labels = allowedTypes(transparent).map((type) => imageTypes[type].label);
  return labels.length > 1
    ? `${labels.slice(0, -1).join(", ")} or ${labels.at(-1)}`
    : (labels[0] ?? "");
}

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, i) => bytes[offset + i] === byte);

const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));

/** The real type of a picture from its first bytes, or `null` if it isn't WebP, PNG or JPG. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (startsWith(bytes, [0x89, ...ascii("PNG"), 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith(bytes, ascii("RIFF")) && startsWith(bytes, ascii("WEBP"), 8)) return "webp";
  return null;
}

export type ImageCheck = { ok: true; type: ImageType } | { ok: false; message: string };

/** Checks the size and real type of an uploaded picture. */
export function checkImage(
  bytes: Uint8Array,
  { transparent }: { transparent: boolean },
): ImageCheck {
  if (bytes.length > MAX_IMAGE_BYTES) {
    return { ok: false, message: `The picture is too big. Use one under ${MAX_IMAGE_LABEL}.` };
  }
  const type = detectImageType(bytes);
  if (!type || !allowedTypes(transparent).includes(type)) {
    const why = transparent && type === "jpg" ? " JPG can't have a see-through background." : "";
    return { ok: false, message: `Choose a ${typeList(transparent)} picture.${why}` };
  }
  return { ok: true, type };
}

/**
 * True for pictures the admin panel uploaded to Vercel Blob. Only these may be
 * deleted: pictures under /public belong to the code, not to the admin.
 */
export function isUploadedImage(src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/** Every picture the options of these categories use. */
function imagesIn(categories: OptionCategory[]): Set<string> {
  const srcs = new Set<string>();
  for (const category of categories) {
    for (const option of category.options) {
      if (option.layer) srcs.add(option.layer);
      if (option.image) srcs.add(option.image.src);
    }
  }
  return srcs;
}

/** Uploaded pictures that were used `before` a change and aren't used any more `after` it. */
export function unusedUploads(before: OptionCategory[], after: OptionCategory[]): string[] {
  const kept = imagesIn(after);
  return [...imagesIn(before)].filter((src) => !kept.has(src) && isUploadedImage(src));
}

/** Every picture that was uploaded for this car, for when the car is deleted. */
export function carUploads({
  images,
  optionCategories,
}: Pick<Model, "images" | "optionCategories">): string[] {
  const srcs = [images.main.src, images.exterior, images.interior, ...imagesIn(optionCategories)];
  return srcs.filter(isUploadedImage);
}
