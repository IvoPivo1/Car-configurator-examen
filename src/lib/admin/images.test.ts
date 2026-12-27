import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";

import type { Option, OptionCategory } from "@/lib/validation/catalog";

import {
  carUploads,
  checkImage,
  detectImageType,
  isUploadedImage,
  MAX_IMAGE_BYTES,
  typeList,
  unusedUploads,
} from "./images";

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(
    parts.flatMap((part) =>
      typeof part === "string" ? [...part].map((char) => char.charCodeAt(0)) : part,
    ),
  );

const png = bytes([0x89], "PNG", [0x0d, 0x0a, 0x1a, 0x0a], [0, 0, 0, 13]);
const jpg = bytes([0xff, 0xd8, 0xff, 0xe0]);
const webp = bytes("RIFF", [0x24, 0, 0, 0], "WEBPVP8 ");
const svg = bytes('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

describe("detectImageType", () => {
  it("knows WebP, PNG and JPG from their first bytes", () => {
    expect(detectImageType(webp)).toBe("webp");
    expect(detectImageType(png)).toBe("png");
    expect(detectImageType(jpg)).toBe("jpg");
  });

  it("rejects other files, whatever they are called", () => {
    expect(detectImageType(svg)).toBeNull();
    expect(detectImageType(bytes("RIFF", [0, 0, 0, 0], "WAVE"))).toBeNull();
    expect(detectImageType(new Uint8Array())).toBeNull();
  });
});

describe("checkImage", () => {
  it("accepts WebP and PNG for see-through pictures", () => {
    expect(checkImage(webp, { transparent: true })).toEqual({ ok: true, type: "webp" });
    expect(checkImage(png, { transparent: true })).toEqual({ ok: true, type: "png" });
  });

  it("rejects JPG for see-through pictures, and says why", () => {
    const result = checkImage(jpg, { transparent: true });
    expect(result).toEqual({
      ok: false,
      message: "Choose a WebP or PNG picture. JPG can't have a see-through background.",
    });
  });

  it("accepts JPG for other pictures", () => {
    expect(checkImage(jpg, { transparent: false })).toEqual({ ok: true, type: "jpg" });
  });

  it("rejects files that aren't pictures", () => {
    expect(checkImage(svg, { transparent: false })).toEqual({
      ok: false,
      message: "Choose a WebP, PNG or JPG picture.",
    });
  });

  it("rejects pictures over the size limit", () => {
    const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
    big.set(png);
    expect(checkImage(big, { transparent: true })).toMatchObject({ ok: false });
    expect(checkImage(big.subarray(0, MAX_IMAGE_BYTES), { transparent: true })).toMatchObject({
      ok: true,
    });
  });
});

describe("typeList", () => {
  it("lists the allowed types in words", () => {
    expect(typeList(true)).toBe("WebP or PNG");
    expect(typeList(false)).toBe("WebP, PNG or JPG");
  });
});

describe("isUploadedImage", () => {
  it("is true only for Vercel Blob addresses", () => {
    expect(isUploadedImage("https://abc123.public.blob.vercel-storage.com/options/a.png")).toBe(
      true,
    );
    expect(isUploadedImage("/cars/nordvik/fjord/layers/wheels.svg")).toBe(false);
    expect(isUploadedImage("https://example.com/a.png")).toBe(false);
    expect(isUploadedImage("https://public.blob.vercel-storage.com.evil.com/a.png")).toBe(false);
    expect(isUploadedImage("http://abc.public.blob.vercel-storage.com/a.png")).toBe(false);
  });
});

describe("pictures no longer used", () => {
  const blob = (name: string) => `https://abc123.public.blob.vercel-storage.com/options/${name}`;

  const option = (name: string, extra: Partial<Option> = {}): Option => ({
    _id: new ObjectId(),
    name,
    detail: "",
    price: 0,
    isDefault: false,
    order: 0,
    ...extra,
  });

  const category = (options: Option[]): OptionCategory => ({
    _id: new ObjectId(),
    name: "Colour",
    selection: "multiple",
    required: false,
    view: "exterior",
    order: 0,
    options,
  });

  const green = option("Green", { layer: blob("green.png") });
  const blue = option("Blue", {
    layer: blob("blue.png"),
    image: { src: blob("blue-s.png"), alt: "" },
  });
  const white = option("White", { layer: "/cars/white.png" });

  it("finds a replaced picture", () => {
    const before = [category([green, white])];
    const after = [category([{ ...green, layer: blob("green-2.png") }, white])];
    expect(unusedUploads(before, after)).toEqual([blob("green.png")]);
  });

  it("finds every picture of a deleted option or category", () => {
    expect(unusedUploads([category([green, blue])], [category([green])])).toEqual([
      blob("blue.png"),
      blob("blue-s.png"),
    ]);
    expect(unusedUploads([category([green]), category([blue])], [category([blue])])).toEqual([
      blob("green.png"),
    ]);
  });

  it("never lists pictures that are still used or that live under /public", () => {
    expect(unusedUploads([category([green, white])], [category([green, white])])).toEqual([]);
    expect(unusedUploads([category([white])], [])).toEqual([]);
  });

  it("finds every uploaded picture of a car that is deleted, and none under /public", () => {
    const car = {
      images: {
        main: { src: blob("main.png"), alt: "The car from the side" },
        exterior: blob("outside.png"),
        interior: "/cars/stand-in/interior.svg",
      },
      optionCategories: [category([green, white]), category([blue])],
    };
    expect(carUploads(car).toSorted()).toEqual(
      ["main.png", "outside.png", "green.png", "blue.png", "blue-s.png"].map(blob).toSorted(),
    );
  });
});
