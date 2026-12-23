"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format-price";

import { usePrice } from "./store-context";

/** Total price and previous/next buttons. Stays at the bottom of the screen while options scroll. */
export function PriceBar({
  onBack,
  onNext,
}: {
  /** Left out on the first step. */
  onBack?: () => void;
  /** Left out on the last step. */
  onNext?: () => void;
}) {
  const { total } = usePrice();

  return (
    <div className="sticky bottom-0 z-10 -mx-6 mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line bg-background px-6 py-4 lg:mx-0 lg:px-0">
      <p>
        <span className="block text-sm text-muted">Total price</span>
        <span className="block text-xl font-semibold whitespace-nowrap">{formatPrice(total)}</span>
      </p>
      <PriceAnnouncer total={total} />
      <div className="flex gap-2">
        {onBack && (
          <Button variant="secondary" onClick={onBack}>
            Back
          </Button>
        )}
        {onNext && <Button onClick={onNext}>Next</Button>}
      </div>
    </div>
  );
}

/**
 * Tells screen reader users the new total after they change an option. It waits until the
 * price stops changing, so ticking several extras quickly gives one message, not many.
 */
function PriceAnnouncer({ total }: { total: number }) {
  const [message, setMessage] = useState("");
  const lastTotal = useRef(total);

  useEffect(() => {
    if (total === lastTotal.current) return;
    const timer = setTimeout(() => {
      lastTotal.current = total;
      setMessage(`Total price ${formatPrice(total)}`);
    }, 700);
    return () => clearTimeout(timer);
  }, [total]);

  return (
    <p role="status" className="sr-only">
      {message}
    </p>
  );
}
