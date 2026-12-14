/** Links between the configurator steps. Scrolls sideways when the steps don't fit. */
export function StepNav({
  steps,
  current,
  onSelect,
}: {
  steps: string[];
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <nav
      aria-label="Configuration steps"
      className="-mx-6 overflow-x-auto px-6 py-1 lg:mx-0 lg:px-0"
    >
      <ol className="flex min-w-max border-b border-line lg:min-w-0">
        {steps.map((step, i) => (
          <li key={step} className="lg:flex-1">
            <button
              type="button"
              aria-current={i === current ? "step" : undefined}
              onClick={() => onSelect(i)}
              className="-mb-px h-11 w-full border-b-2 border-transparent px-2 sm:px-3 text-sm font-medium whitespace-nowrap text-muted transition-colors -outline-offset-2! hover:text-foreground aria-[current=step]:border-brand aria-[current=step]:text-foreground"
            >
              {step}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
