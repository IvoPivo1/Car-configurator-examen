import Image from "next/image";

// Imported, so its address changes with the picture and browsers never show an old one.
import banner from "../../public/home-banner.webp";

/**
 * The car in the dark, behind the text on the home page and the login pages. Only sets the
 * mood. The picture ends in black, so it blends into a black page.
 */
export function BannerPicture({ className }: { className: string }) {
  return (
    <Image
      src={banner}
      alt=""
      preload
      sizes="(min-width: 1280px) 100vw, 1200px"
      // The standard 75 makes dark areas and fine edges blurry.
      quality={90}
      className={`absolute inset-x-0 bottom-0 -z-10 w-full object-cover object-[85%_50%] lg:object-right ${className}`}
    />
  );
}
