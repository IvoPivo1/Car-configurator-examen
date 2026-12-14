import { formatPrice } from "@/lib/format-price";

const button =
  "inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition";

/** Total price and previous/next buttons. Stays at the bottom of the screen while options scroll. */
export function PriceBar({
  total,
  onBack,
  onNext,
}: {
  total: number;
  /** Left out on the first step. */
  onBack?: () => void;
  /** Left out on the last step. */
  onNext?: () => void;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-6 mt-8 flex items-center justify-between gap-4 border-t border-line bg-background px-6 py-4 lg:mx-0 lg:px-0">
      <p>
        <span className="block text-sm text-muted">Total price</span>
        <span className="block text-xl font-semibold whitespace-nowrap">{formatPrice(total)}</span>
      </p>
      <div className="flex gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`${button} border border-line bg-background hover:bg-stage`}
          >
            Back
          </button>
        )}
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            className={`${button} bg-brand text-on-brand hover:opacity-90`}
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
