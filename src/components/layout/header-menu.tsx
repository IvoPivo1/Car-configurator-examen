"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * A button in the header that shows and hides a panel with links. The panel closes after
 * choosing a link, on Escape, on a press outside it and when keyboard focus moves on.
 */
export function HeaderMenu({
  label,
  buttonClassName,
  panelClassName,
  children,
}: {
  label: (open: boolean) => ReactNode;
  buttonClassName: string;
  panelClassName: string;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!open || !element) return;

    const close = () => setOpen(false);
    const isInside = (target: EventTarget | null) => element.contains(target as Node | null);
    const onPress = (event: PointerEvent) => {
      if (!isInside(event.target)) close();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.relatedTarget && !isInside(event.relatedTarget)) close();
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest("a")) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      button.current?.focus();
    };

    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKeyDown);
    element.addEventListener("focusout", onFocusOut);
    element.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("focusout", onFocusOut);
      element.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <div ref={root}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={buttonClassName}
      >
        {label(open)}
      </button>
      <div id={id} hidden={!open} className={panelClassName}>
        {children}
      </div>
    </div>
  );
}
