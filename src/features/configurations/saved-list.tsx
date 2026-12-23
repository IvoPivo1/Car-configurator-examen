"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Dialog } from "@/components/ui/dialog";

import { deleteConfigurationAction } from "./actions";

/** A saved configuration as the list shows it. Everything is worked out on the server. */
export type SavedItem = {
  id: string;
  name: string;
  /** `null` when the car is hidden or deleted: it can then only be deleted. */
  car: {
    name: string;
    editHref: string;
    /** The outside of the car with the chosen colour and wheels drawn on top. */
    picture: { base: string; layers: string[] };
  } | null;
  total: string;
  updated: { iso: string; label: string };
};

/** The user's saved configurations, with buttons to change or delete each one. */
export function SavedList({ items }: { items: SavedItem[] }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [deleting, setDeleting] = useState<SavedItem>();
  const [message, setMessage] = useState("");

  function deleted(name: string) {
    // Closed first, so the dialog doesn't give focus back to a button that is about to go.
    flushSync(() => setDeleting(undefined));
    setMessage(`“${name}” was deleted.`);
    headingRef.current?.focus();
  }

  return (
    <>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-4xl font-semibold tracking-[-0.035em] break-words focus:outline-none sm:text-5xl"
      >
        Saved configurations
      </h1>
      <p role="status" className="mt-4 font-medium empty:hidden">
        {message}
      </p>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-stage p-8">
          <p className="text-lg font-medium">You haven&apos;t saved any cars yet.</p>
          <p className="mt-2 text-muted">
            Build a car and press Save configuration on the summary.
          </p>
          <ButtonLink href="/#cars" className="mt-6">
            Configure a car
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {items.map((item) => (
            <li key={item.id}>
              <Card item={item} onDelete={() => setDeleting(item)} />
            </li>
          ))}
        </ul>
      )}

      {deleting && (
        <DeleteDialog
          item={deleting}
          onClose={() => setDeleting(undefined)}
          onDeleted={() => deleted(deleting.name)}
        />
      )}
    </>
  );
}

function Card({ item, onDelete }: { item: SavedItem; onDelete: () => void }) {
  const { car } = item;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line p-6">
      {car && (
        <div className="relative mb-5 overflow-hidden rounded-xl bg-stage">
          {/* The name and car below say what it is, so the pictures are decorative. */}
          {[car.picture.base, ...car.picture.layers].map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              width={1600}
              height={640}
              sizes="(min-width: 768px) 520px, 100vw"
              className={i === 0 ? "h-auto w-full" : "absolute inset-0 h-full w-full"}
            />
          ))}
        </div>
      )}
      <h2 className="text-xl font-semibold tracking-[-0.02em] break-words">{item.name}</h2>
      <p className="mt-1 text-muted">{car ? car.name : "This car is no longer available."}</p>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-muted">Total</dt>
          <dd className="font-medium">{item.total}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Last changed</dt>
          <dd className="font-medium">
            <time dateTime={item.updated.iso}>{item.updated.label}</time>
          </dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        {car && (
          <ButtonLink href={car.editHref}>
            Change<span className="sr-only"> {item.name}</span>
          </ButtonLink>
        )}
        <Button variant="danger" onClick={onDelete}>
          Delete<span className="sr-only"> {item.name}</span>
        </Button>
      </div>
    </article>
  );
}

function DeleteDialog({
  item,
  onClose,
  onDeleted,
}: {
  item: SavedItem;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function remove() {
    if (pending) return;
    startTransition(async () => {
      const result = await deleteConfigurationAction(item.id);
      if (result.ok) onDeleted();
      else setError(result.message);
    });
  }

  return (
    <Dialog title={`Delete “${item.name}”?`} onClose={onClose}>
      <p className="mt-3 text-muted">
        The saved configuration is gone for good. You can still build the car again.
      </p>
      {/* "Keep it" comes first, so it is the button that has focus when the dialog opens. */}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onClose}>
          Keep it
        </Button>
        <Button variant="danger" aria-disabled={pending} onClick={remove}>
          {pending ? "Deleting…" : "Delete"}
        </Button>
      </div>
      <p role="alert" className="mt-4 text-sm font-medium text-error empty:hidden">
        {error}
      </p>
    </Dialog>
  );
}
