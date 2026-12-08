import Link from "next/link";
import BottleImage from "@/components/BottleImage";
import FavoriteButton from "@/components/FavoriteButton";
import type { ProductCardWine } from "@/components/ProductCard";
import { formatPrice } from "@/lib/format";
import { accentStyle } from "@/lib/wine-types";

// One favorite wine as a row on /favoriter, like a row in the cart:
// a small image, the text, and the heart that removes the favorite.
// Only the image and the name are links, so the heart isn't a button inside a link.
// The row has its wine's accent colour, like a product card: "Slutsåld" follows the wine.
export default function FavoriteRow({ wine }: { wine: ProductCardWine }) {
  const href = `/viner/${wine.slug}`;

  return (
    <article className="flex items-center gap-4 border-b border-line py-6" style={accentStyle(wine.type)}>
      {/* 4:5 like the bottle images, so no part of the bottle is cut off */}
      <Link href={href} className="relative aspect-[4/5] h-28 shrink-0">
        <BottleImage name={wine.name} type={wine.type} sizes="96px" showName={false} />
      </Link>

      <div className="flex-1">
        <Link href={href}>
          <h2 className="font-semibold text-2xl">{wine.name}</h2>
        </Link>
        <p className="mt-1 text-muted">{wine.producer}</p>
        <p className="mt-1">
          {wine.vintage ?? "Utan årgång"} · {formatPrice(wine.price)}
        </p>
        {wine.stock === 0 && <p className="mt-1 text-accent">Slutsåld</p>}
      </div>

      {/* Every wine on /favoriter is a favorite, so the heart is filled in */}
      <FavoriteButton productId={wine.id} isFavorite={true} />
    </article>
  );
}
