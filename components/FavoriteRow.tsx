import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "@/components/FavoriteButton";
import type { ProductCardWine } from "@/components/ProductCard";

// One favorite wine as a row on /favoriter, like a row in the cart:
// a small image, the text, and the heart that removes the favorite.
// Only the image and the name are links, so the heart isn't a button inside a link.
export default function FavoriteRow({ wine }: { wine: ProductCardWine }) {
  const href = `/viner/${wine.slug}`;

  return (
    <article className="flex items-center gap-4 border-b border-line py-6">
      <Link href={href} className="relative h-28 w-24 shrink-0 bg-sand">
        <Image src={wine.image_url} alt={wine.name} fill sizes="96px" className="object-contain p-3" />
      </Link>

      <div className="flex-1">
        <Link href={href}>
          <h2 className="font-semibold text-2xl">{wine.name}</h2>
        </Link>
        <p className="mt-1 text-muted">{wine.producer}</p>
        <p className="mt-1">
          {wine.vintage ?? "Utan årgång"} · {wine.price} kr
        </p>
      </div>

      {/* Every wine on /favoriter is a favorite, so the heart is filled in */}
      <FavoriteButton productId={wine.id} isFavorite={true} />
    </article>
  );
}
