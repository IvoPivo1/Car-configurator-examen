/** Says if customers can see a car. The filled or empty dot is only decoration. */
export function Visibility({ visible }: { visible: boolean }) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full border border-current ${visible ? "bg-current" : ""}`}
      />
      {visible ? "Visible to customers" : "Hidden"}
    </p>
  );
}
