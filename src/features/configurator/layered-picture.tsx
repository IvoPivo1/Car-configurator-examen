import Image from "next/image";

import { HEIGHT, QUALITY, WIDTH } from "./car-preview";

/** A car picture with option pictures drawn on top, which fade in when they change. */
export function LayeredPicture({
  base,
  layers,
  alt,
  sizes,
}: {
  base: string;
  layers: string[];
  alt: string;
  sizes: string;
}) {
  const shared = { width: WIDTH, height: HEIGHT, sizes, quality: QUALITY };
  return (
    <div className="relative">
      <Image src={base} alt={alt} {...shared} className="h-auto w-full" />
      {layers.map((src) => (
        <Image
          key={src}
          src={src}
          alt=""
          {...shared}
          className="absolute inset-0 h-full w-full motion-safe:animate-[fade-in_300ms_ease-out]"
        />
      ))}
    </div>
  );
}
