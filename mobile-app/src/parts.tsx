import type { MealState } from "@meal-planner/shared";
import type { ReactNode } from "react";

const ICON_PATHS = {
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  plus: "M12 5v14M5 12h14",
  dish: "M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 3v1.5",
};

/**
 * Draws an icon. A screen reader skips it, because a text or a label next to it says the same.
 *
 * @param props The name of the icon and its size in pixels.
 * @returns The icon.
 */
export function Icon({ name, size = 20 }: { name: keyof typeof ICON_PATHS; size?: number }): ReactNode {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "dish" ? 1.6 : 2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

const STATE_TEXTS: Record<MealState, string> = {
  chosen: "✓ Chosen",
  proposed: "◔ Proposed",
  suggested: "✎ Suggested",
};

/**
 * Shows the state of a meal as a coloured label with a sign and a word.
 *
 * @param props The state of the meal.
 * @returns The label.
 */
export function StateChip({ state }: { state: MealState }): ReactNode {
  return <span className={`chip ${state}`}>{STATE_TEXTS[state]}</span>;
}

/** The content of a message to the user. */
interface BannerProps {
  kind: "error" | "warn";
  title: ReactNode;
  text?: string;
  /** The button that helps the user, for example "Try again". */
  action?: { label: string; onClick: () => void };
}

/**
 * Shows a message about a problem. A screen reader reads it at once.
 *
 * @param props The content of the message.
 * @returns The message.
 */
export function Banner({ kind, title, text, action }: BannerProps): ReactNode {
  return (
    <div className={`banner ${kind}`} role={kind === "error" ? "alert" : "status"}>
      <span className="ic" aria-hidden="true">
        !
      </span>
      <div>
        <span className="sr">{kind === "error" ? "Error. " : "Notice. "}</span>
        <p>
          <b>{title}</b>
        </p>
        {text && <p>{text}</p>}
        {action && <button onClick={action.onClick}>{action.label}</button>}
      </div>
    </div>
  );
}

/**
 * Shows grey blocks while the user waits for the content.
 *
 * @param props The text for the user, and the number of blocks.
 * @returns The text and the blocks.
 */
export function Loading({ text, blocks }: { text: string; blocks: number }): ReactNode {
  return (
    <>
      <p className="status" role="status">
        {text}
      </p>
      {Array.from({ length: blocks }, (_, block) => (
        <div className="skel" key={block} />
      ))}
    </>
  );
}

/**
 * Shows that there is nothing yet, with a button for the next step.
 *
 * @param props The title, the explanation and the button.
 * @returns The message in the middle of the free space.
 */
export function Empty({ title, text, children }: { title: string; text: string; children: ReactNode }): ReactNode {
  return (
    <div className="empty">
      <span className="tile">
        <Icon name="dish" size={28} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
