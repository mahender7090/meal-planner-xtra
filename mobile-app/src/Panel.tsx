import { useEffect, useRef, type ReactNode } from "react";

/** The content of a panel over or next to the week. */
interface PanelProps {
  title: ReactNode;
  subtitle?: string;
  /** True on a desktop. The panel is then a pane next to the week, and not a sheet over it. */
  isPane: boolean;
  onClose: () => void;
  /** True while the user cannot close the panel, for example during a save. */
  isLocked?: boolean;
  /** The part under the content, which stays visible in a pane. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Shows "Add a meal" or the recipe details. The keyboard focus goes to the
 * title when the panel opens, and the Escape key closes the panel.
 *
 * @param props The content of the panel.
 * @returns A sheet over the week on a phone, or a pane next to it on a desktop.
 */
export function Panel({ title, subtitle, isPane, onClose, isLocked, footer, children }: PanelProps): ReactNode {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  // When the used button is no longer on the screen, the browser drops the keyboard focus. The title then gets it.
  useEffect(() => {
    if (document.activeElement === document.body) {
      heading.current?.focus({ preventScroll: true });
    }
  });

  useEffect(() => {
    /**
     * Closes the panel when the user presses Escape.
     *
     * @param event The pressed key.
     */
    function closeOnEscape(event: KeyboardEvent): void {
      if (event.key === "Escape" && !isLocked) {
        onClose();
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose, isLocked]);

  const head = (
    <div className={isPane ? "pane-head" : "sh-head"}>
      <div>
        <h2 id="panel-title" tabIndex={-1} ref={heading}>
          {title}
        </h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <button className="close" onClick={onClose} disabled={isLocked}>
        Close
      </button>
    </div>
  );
  if (isPane) {
    return (
      <aside className="pane" aria-labelledby="panel-title">
        {head}
        <div className="pbody">{children}</div>
        {footer}
      </aside>
    );
  }
  return (
    <>
      <div className="scrim" onClick={isLocked ? undefined : onClose} />
      <div className="sheet tall" role="dialog" aria-modal="true" aria-labelledby="panel-title">
        <div className="grab" aria-hidden="true" />
        {head}
        <div className="sheet-scroll">
          {children}
          {footer}
        </div>
      </div>
    </>
  );
}
