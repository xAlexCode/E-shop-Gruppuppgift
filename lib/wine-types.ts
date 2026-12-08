import type { CSSProperties } from "react";

// The seven wine types. `value` is stored in the database and used in the URL (?typ=rott),
// `label` is what the customer sees.
// `accent` is the type's accent colour: buttons, focus rings and other details on
// /viner?typ=… and on the wine pages. Every colour has at least 4.5:1 contrast
// against the paper, against white and with light text on it.
export const WINE_TYPES = [
  { value: "rott", label: "Rött", accent: "#6a1f35" },
  { value: "vitt", label: "Vitt", accent: "#6b5a12" },
  { value: "rose", label: "Rosé", accent: "#9c2f55" },
  { value: "mousserande", label: "Mousserande", accent: "#7a5c0f" },
  { value: "dessert", label: "Dessertvin", accent: "#8a4a12" },
  { value: "orange", label: "Orange", accent: "#a13d0b" },
  { value: "alkoholfritt", label: "Alkoholfritt", accent: "#3f6343" },
];

// The style that sets the accent colour for one wine type, for the element that
// wraps the page. An unknown type, or no type, gives no style: the accent stays wine red.
export function accentStyle(type: string): CSSProperties | undefined {
  const accent = WINE_TYPES.find((wineType) => wineType.value === type)?.accent;
  return accent ? ({ "--color-accent": accent } as CSSProperties) : undefined;
}
