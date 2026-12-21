import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BrandBar } from "@/components/brand-bar";
import { ErrorMessage } from "@/components/error-message";
import { ButtonLink } from "@/components/ui/button-link";
import { Configurator } from "@/features/configurator/configurator";
import { brandStyle } from "@/lib/brand-style";
import { hasLostChoices } from "@/lib/pricing/selections";
import { getPublishedCars } from "@/server/catalog";
import { getMine } from "@/server/configurations";
import { requireUser } from "@/server/session";

// Reads the login cookie and the user's own configuration on every visit.
export const instant = false;

export const metadata: Metadata = {
  title: "Change configuration",
  robots: { index: false },
};

const backLink =
  "text-sm font-medium text-muted underline underline-offset-4 hover:text-foreground";

export default async function EditConfigurationPage({
  params,
}: PageProps<"/account/configurations/[id]/edit">) {
  const { id } = await params;
  await requireUser(`/account/configurations/${id}/edit`);
  const [saved, cars] = await Promise.all([getMine(id), getPublishedCars()]);
  // Also when it belongs to someone else, so ids can't be probed.
  if (!saved) notFound();

  const car = cars.find(({ model }) => model.id === saved.modelId);
  if (!car) {
    return (
      <ErrorMessage
        eyebrow={saved.name}
        title="This car is no longer available."
        actions={
          <ButtonLink href="/account/configurations">Back to your configurations</ButtonLink>
        }
      >
        <p>
          The car has been taken out of the configurator, so this configuration can&apos;t be
          changed.
        </p>
      </ErrorMessage>
    );
  }

  const { brand, model } = car;
  const lost = hasLostChoices(model, saved.selections);

  return (
    <div style={brandStyle(brand.theme)} className="flex flex-1 flex-col">
      <BrandBar brand={brand} />
      <div className="mx-auto w-full max-w-6xl px-6 pt-8 lg:pb-16">
        <Link href="/account/configurations" className={backLink}>
          Your configurations
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] break-words sm:text-4xl">
          {saved.name}
        </h1>
        <p className="mt-1 text-muted">
          {brand.name} {model.name}
        </p>
        {lost && (
          <p className="mt-4 max-w-2xl rounded-xl bg-stage p-4">
            Some options you chose are no longer available, so the standard choice is shown instead.
            Check your choices, then press Update configuration on the summary.
          </p>
        )}
        <Configurator
          brandName={brand.name}
          model={model}
          saved={{ id: saved.id, name: saved.name, selections: saved.selections }}
        />
      </div>
    </div>
  );
}
