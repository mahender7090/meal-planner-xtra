import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

// Line icons copied from the symbols in mockups/plan-my-week-screens.html (24 x 24 view box).
const PATHS = {
  back: "M19 12H5M11 6l-6 6 6 6",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  plus: "M12 5v14M5 12h14",
  warn: "M12 3l10 18H2L12 3zM12 10v5M12 18v.5",
  fork: "M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1.5-3 4-3 7 0 2 1 3 3 3",
  check: "M5 12.5l4.5 4.5L19 7",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z",
  move: "M4 12h16M15 7l5 5-5 5",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
} as const;

export type IconName = keyof typeof PATHS | "dots";

interface Props {
  name: IconName;
  color: string;
  size?: number;
  strokeWidth?: number;
}

/** Decorative: the parent control carries the accessibility label. */
export function Icon({ name, color, size = 24, strokeWidth = 2 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === "dots" ? (
        <>
          <Circle cx={12} cy={5} r={1.6} fill={color} stroke={color} strokeWidth={strokeWidth} />
          <Circle cx={12} cy={12} r={1.6} fill={color} stroke={color} strokeWidth={strokeWidth} />
          <Circle cx={12} cy={19} r={1.6} fill={color} stroke={color} strokeWidth={strokeWidth} />
        </>
      ) : (
        <>
          <Path
            d={PATHS[name]}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {name === "eye" ? <Circle cx={12} cy={12} r={3} fill="none" stroke={color} strokeWidth={strokeWidth} /> : null}
        </>
      )}
    </Svg>
  );
}
