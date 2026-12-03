import Image from "next/image";
import { WINE_TYPES } from "@/lib/wine-types";

// Where the label sits in each type's illustration, in percent of the image:
// left and right edge (x), top and bottom edge (y).
type Label = { left: number; right: number; top: number; bottom: number };

const LABELS: Record<string, Label> = {
  rott: { left: 36, right: 64, top: 48, bottom: 80 },
  vitt: { left: 36, right: 64, top: 48, bottom: 80 },
  rose: { left: 36, right: 64, top: 48, bottom: 80 },
  orange: { left: 36, right: 64, top: 59, bottom: 84 },
  alkoholfritt: { left: 36, right: 64, top: 59, bottom: 84 },
  mousserande: { left: 35, right: 64, top: 64, bottom: 86 },
  // The oval label is narrower, so the text gets a narrower area
  dessert: { left: 40, right: 60, top: 55, bottom: 85 },
};

// The text may use this share of the label's width; the rest is margin
const TEXT_SHARE = 0.85;
// One letter in Unica One is about 0.5 of the font size wide (measured).
// 0.55 leaves some room for wide letters like M and W.
const LETTER_WIDTH = 0.55;
// The largest font size, in percent of the image's width, for short names
const MAX_SIZE = 5;

// The font size, in percent of the image's width (cqw), at which the name's
// longest word fits across the text box. Then the name can break between words,
// but a word is never cut off.
function fontSize(name: string, textWidth: number) {
  const longestWord = Math.max(...name.split(" ").map((word) => word.length));
  return Math.min(MAX_SIZE, textWidth / (longestWord * LETTER_WIDTH));
}

// Our own illustration of a bottle for the wine's type, with the wine's name
// written on the label. Fills its parent, which sets the size and the 4:5 shape.
// decorative: the image is only decoration (alt=""), e.g. on a card with its own text.
// showName: false leaves the label empty, for small thumbnails where the name
// is already written next to the image.
export default function BottleImage({
  name,
  type,
  sizes,
  eager = false,
  decorative = false,
  showName = true,
}: {
  name: string;
  type: string;
  sizes: string;
  eager?: boolean;
  decorative?: boolean;
  showName?: boolean;
}) {
  // An unknown type shows the red bottle
  const bottle = LABELS[type] ? type : "rott";
  const label = LABELS[bottle];
  // The alt text tells the wine's own type ("rott" → "Rött"), even when the
  // bottle is the red fallback
  const typeLabel = WINE_TYPES.find((wineType) => wineType.value === type)?.label ?? type;
  // The text box: the label's width minus the margin, centered on the label
  const textWidth = (label.right - label.left) * TEXT_SHARE;
  const textLeft = (label.left + label.right - textWidth) / 2;

  return (
    // @container: the text size below (cqw) follows this box's width
    <div className="@container absolute inset-0">
      <Image
        src={`/bottles/${bottle}.webp`}
        alt={decorative ? "" : `${name}, ${typeLabel}`}
        fill
        loading={eager ? "eager" : "lazy"}
        sizes={sizes}
        className="object-cover"
      />
      {/* The name is already in the alt text, so screen readers skip it here */}
      {showName && (
        <div
          aria-hidden="true"
          className="absolute flex items-center justify-center text-center font-display leading-tight text-ink [overflow-wrap:anywhere]"
          style={{
            left: `${textLeft}%`,
            top: `${label.top}%`,
            width: `${textWidth}%`,
            height: `${label.bottom - label.top}%`,
            fontSize: `${fontSize(name, textWidth)}cqw`,
          }}
        >
          {name}
        </div>
      )}
    </div>
  );
}
