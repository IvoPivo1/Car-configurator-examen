/**
 * Says if customers can see a brand or car. A shown car under a hidden brand is still hidden,
 * and the text says why. The filled or empty dot is only decoration.
 */
export function Visibility({
  visible,
  brandHidden = false,
}: {
  visible: boolean;
  brandHidden?: boolean;
}) {
  const shown = visible && !brandHidden;
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full border border-current ${shown ? "bg-current" : ""}`}
      />
      {shown ? "Visible to customers" : visible ? "Hidden, because the brand is hidden" : "Hidden"}
    </p>
  );
}
