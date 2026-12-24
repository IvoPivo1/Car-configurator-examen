import type { ReactNode } from "react";

import { BannerPicture } from "@/components/banner-picture";
import { carToSave } from "@/lib/auth/redirect";
import { getBrandBySlug, getModelWithOptions } from "@/server/catalog";

import { KeptCar } from "./kept-car";

/**
 * Black page shared by login and register, with the form where the home page has its headline.
 * Next to it is the car from the banner, or the car the visitor is about to save.
 */
export async function AuthPage({
  title,
  intro,
  next,
  children,
}: {
  title: string;
  intro: string;
  /** Where the visitor goes afterwards. */
  next: string;
  children: ReactNode;
}) {
  const toSave = carToSave(next);
  const [brand, model] = toSave
    ? await Promise.all([
        getBrandBySlug(toSave.brand),
        getModelWithOptions(toSave.brand, toSave.model),
      ])
    : [];
  const car = toSave && brand && model ? { path: toSave.path, brand, model } : null;

  return (
    <AuthFrame
      car={
        car && (
          <KeptCar
            carName={`${car.brand.name} ${car.model.name}`}
            model={car.model}
            path={car.path}
          />
        )
      }
      background={
        // A fixed height, so the picture stays below the text when the form gets longer.
        !car && <BannerPicture className="h-[24.5rem] mask-b-from-85% lg:h-[34rem] xl:h-[44rem]" />
      }
    >
      <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">{title}</h1>
      <p className="mt-4 mb-10 text-lg leading-8 text-balance text-muted">
        {car ? `Then you can give your ${car.model.name} a name and save it.` : intro}
      </p>
      {children}
    </AuthFrame>
  );
}

/** The layout. Also used while the page loads, without pictures, so the wrong car never shows. */
export function AuthFrame({
  car,
  background,
  children,
}: {
  /** Shown next to the form. */
  car?: ReactNode;
  background?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="theme-dark relative isolate flex min-h-[min(44rem,calc(100svh-4rem))] flex-1 overflow-hidden">
      {background}
      <div
        className={`mx-auto grid w-full max-w-6xl content-center items-center gap-x-16 gap-y-8 px-6 lg:grid-cols-[26rem_1fr] ${car ? "py-10 md:py-16" : "pt-12 pb-72 md:pt-16 lg:pb-16"}`}
      >
        <div className="w-full max-w-[26rem]">{children}</div>
        {car && <div className="max-lg:order-first">{car}</div>}
      </div>
    </div>
  );
}
