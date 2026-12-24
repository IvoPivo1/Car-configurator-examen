"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  saveConfigurationAction,
  updateConfigurationAction,
} from "@/features/configurations/actions";
import { authClient } from "@/lib/auth/client";
import { loginPath } from "@/lib/auth/redirect";
import { formatPrice } from "@/lib/format-price";

import { keepChoicesForLogin } from "./kept-choices";
import { optionPrice } from "./option-price";
import { SaveDialog } from "./save-dialog";
import { useConfigurator, usePrice } from "./store-context";

/** A saved configuration that is open for changes. */
export type OpenConfiguration = { id: string; name: string };

const linkStyles = "font-medium underline underline-offset-4";

/** Everything that has been chosen, with prices, and the button that saves it. */
export function Summary({
  carName,
  saved,
  preview,
  saveOpen,
  onSaveOpenChange,
}: {
  carName: string;
  /** Given when changing a saved configuration: the button then updates it. */
  saved?: OpenConfiguration;
  /** Leaves out the save button. */
  preview: boolean;
  saveOpen: boolean;
  onSaveOpenChange: (open: boolean) => void;
}) {
  const noteId = useId();
  const router = useRouter();
  const categories = useConfigurator((state) => state.model.optionCategories);
  const modelId = useConfigurator((state) => state.model.id);
  const selections = useConfigurator((state) => state.selections);
  const reset = useConfigurator((state) => state.reset);
  const { base, lines, total } = usePrice();
  // Read in the browser, so the configurator page can stay static.
  const { data: session, isPending } = authClient.useSession();
  const [savedName, setSavedName] = useState<string>();

  function startSaving() {
    if (isPending) return;
    if (!session) {
      router.push(loginPath(keepChoicesForLogin(selections)));
      return;
    }
    setSavedName(undefined);
    onSaveOpenChange(true);
  }

  return (
    <>
      <dl className="divide-y divide-line">
        <Row label="Model" name={carName} price={formatPrice(base)} />
        {categories.map((category) => {
          const chosen = lines.filter((line) => line.category.id === category.id);
          return chosen.length > 0 ? (
            chosen.map(({ option }) => (
              <Row
                key={option.id}
                label={category.name}
                name={option.name}
                price={optionPrice(option.price)}
              />
            ))
          ) : (
            <Row key={category.id} label={category.name} name="None chosen" />
          );
        })}
        <div className="flex items-baseline justify-between gap-4 py-4 font-semibold">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>

      {preview ? (
        <p className="mt-4 text-sm text-muted">Customers can save their car here.</p>
      ) : (
        <>
          <Button
            onClick={startSaving}
            aria-disabled={isPending}
            aria-describedby={!isPending && !session ? noteId : undefined}
            className="mt-4 w-full"
          >
            {saved ? "Update configuration" : "Save configuration"}
          </Button>
          {!isPending && !session && (
            <p id={noteId} className="mt-3 text-sm text-muted">
              You&apos;ll log in first. Your choices are kept.
            </p>
          )}
        </>
      )}
      {/* Always in the page, so screen readers announce the message when it appears. */}
      <p role="status" className="mt-3 text-sm empty:hidden">
        {savedName && (
          <>
            {saved ? `Changes to “${savedName}” saved.` : `Saved as “${savedName}”.`}{" "}
            <Link href="/account/configurations" className={linkStyles}>
              {saved ? "Back to your configurations" : "See your saved configurations"}
            </Link>
          </>
        )}
      </p>

      <Button variant="secondary" onClick={reset} className="mt-6">
        {saved ? "Undo changes" : "Start over"}
      </Button>

      {saveOpen && session && !preview && (
        <SaveDialog
          title={saved ? "Update configuration" : "Save configuration"}
          saveLabel={saved ? "Update" : "Save"}
          defaultName={saved?.name ?? carName}
          onSave={(name) =>
            saved
              ? updateConfigurationAction(saved.id, { name, selections })
              : saveConfigurationAction(modelId, { name, selections })
          }
          onSaved={({ name }) => {
            onSaveOpenChange(false);
            setSavedName(name);
          }}
          onClose={() => onSaveOpenChange(false)}
        />
      )}
    </>
  );
}

function Row({ label, name, price }: { label: string; name: string; price?: string }) {
  return (
    <div className="py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 flex items-baseline justify-between gap-4">
        <span className="font-medium">{name}</span>
        {price && <span className="shrink-0 text-sm">{price}</span>}
      </dd>
    </div>
  );
}
