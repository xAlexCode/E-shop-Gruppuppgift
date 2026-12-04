import Link from "next/link";
import BottleImage from "@/components/BottleImage";
import FavoriteButton from "@/components/FavoriteButton";
import { WINE_TYPES } from "@/lib/wine-types";
import AddToCartButton from "./AddToCartButton";

// The fields the card needs. A page that shows cards selects these columns.
// image_url is no longer shown on the card (BottleImage uses type), but it stays
// so the pages that select it don't have to change.
export type ProductCardWine = {
  id: number;
  slug: string;
  name: string;
  type: string;
  country: string;
  vintage: number | null;
  price: number;
  stock: number;
  image_url: string;
  producer: string;
};

// Touchpoint: one wine as a card. Used on /viner and later on / and /favoriter.
// Only the image and the name are links. The price row stays outside the links,
// so that O can put "Lägg i varukorg" next to the price (ticket 11) and A can put
// the heart in the image's corner (ticket 17) without a button inside a link.
// isFavorite: whether the logged-in customer already has the wine as a favorite.
// eager: load the image at once. Set it on cards that are visible when the page
// opens, because one of their images can be the largest thing painted (LCP).
// The card has its own light surface and border, because the bottle images have
// no background. On hover the border turns wine red; only the colour changes,
// so nothing moves. Both links get a wine-red ring when focused with Tab.
// A clear focus ring for the card's links, in wine red
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine";

export default function ProductCard({
  wine,
  isFavorite,
  eager = false,
}: {
  wine: ProductCardWine;
  isFavorite: boolean;
  eager?: boolean;
}) {
  const href = `/viner/${wine.slug}`;
  // The database stores "rott", the customer sees "Rött"
  const typeLabel = WINE_TYPES.find((type) => type.value === wine.type)?.label ?? wine.type;

  return (
    <article className="flex flex-col rounded-md border border-line bg-card pb-4 transition-colors hover:border-wine">
      <div className="relative aspect-[4/5]">
        <Link href={href} className={`absolute inset-0 rounded-t-md ${focusRing}`}>
          <BottleImage
            name={wine.name}
            type={wine.type}
            eager={eager}
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        </Link>
        {/* A sold-out wine gets a label in the corner opposite the heart */}
        {wine.stock === 0 && (
          <p className="absolute top-2 left-2 bg-ink px-2 py-1 text-xs uppercase tracking-widest text-cream">
            Slutsåld
          </p>
        )}
        <div className="absolute top-2 right-2">
          <FavoriteButton productId={wine.id} isFavorite={isFavorite} />
        </div>
      </div>

      <Link href={href} className={`mx-4 mt-4 block ${focusRing}`}>
        <p className="text-sm text-muted">
          {wine.country} · {typeLabel} · {wine.vintage ?? "Utan årgång"}
        </p>
        <h2 className="mt-2 font-semibold text-xl">{wine.name}</h2>
        <p className="mt-1 text-sm text-muted">{wine.producer}</p>
      </Link>

      <div className="mx-4 mt-auto flex items-center justify-between gap-4 pt-4">
        <p className="text-lg">{wine.price} kr</p>
        <AddToCartButton wine={{ id: wine.id }} stock={wine.stock} />
      </div>
    </article>
  );
}
