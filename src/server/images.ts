import "server-only";

import { del, put } from "@vercel/blob";

import { checkImage, imageTypes, isUploadedImage, type ImageType } from "@/lib/admin/images";

/*
 * Pictures uploaded in the admin panel are stored in Vercel Blob, because a Vercel
 * server can't keep files of its own. Needs BLOB_READ_WRITE_TOKEN (see README).
 */

export type CheckedImage = { bytes: Buffer; type: ImageType };

/**
 * The picture chosen in a file field: `null` when none was chosen, or the reason it
 * can't be used.
 */
export async function readImage(
  value: FormDataEntryValue | null,
  options: { transparent: boolean },
): Promise<{ ok: true; image: CheckedImage | null } | { ok: false; message: string }> {
  // A file field with nothing chosen still sends an empty file.
  if (!(value instanceof File) || value.size === 0) return { ok: true, image: null };

  const bytes = Buffer.from(await value.arrayBuffer());
  const checked = checkImage(bytes, options);
  if (!checked.ok) return checked;
  return { ok: true, image: { bytes, type: checked.type } };
}

/** Stores a checked picture under `folder` and returns its public address. */
export async function uploadImage(folder: string, image: CheckedImage): Promise<string> {
  const blob = await put(`${folder}/picture.${image.type}`, image.bytes, {
    access: "public",
    // Every upload gets its own address, so browsers never show an old cached picture.
    addRandomSuffix: true,
    contentType: imageTypes[image.type].mime,
  });
  return blob.url;
}

/** Deletes pictures the admin panel uploaded. Others (under /public) are left alone. */
export async function deleteUploads(srcs: string[]): Promise<void> {
  const uploaded = srcs.filter(isUploadedImage);
  if (uploaded.length === 0) return;
  try {
    await del(uploaded);
  } catch (error) {
    // The change is already saved; a leftover file only takes up space.
    console.error("Could not delete old pictures", uploaded, error);
  }
}
