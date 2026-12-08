import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import sql from "@/lib/db";
import BottleImage from "@/components/BottleImage";
import FavoriteButton from "@/components/FavoriteButton";
import { ProductPurchase } from "@/components/AddToCartButton";
import ReviewForm from "@/components/ReviewForm";
import Stars from "@/components/Stars";
import { getUser } from "@/lib/auth";
import { getFavoriteIds } from "@/lib/favorites";
import { formatPrice, lowStockText } from "@/lib/format";
import { hasPurchased } from "@/lib/orders";
import { accentStyle } from "@/lib/wine-types";

type Wine = {
  id: number;
  slug: string;
  name: string;
  type: string;
  producer: string;
  country: string;
  region: string | null;
  grape: string | null;
  vintage: number | null;
  price: number;
  volume_ml: number;
  alcohol: string | null; // numeric comes back as text, e.g. "13.5"
  body: number | null;
  sweetness: number | null;
  tannin: number | null;
  acidity: number | null;
  food_pairing: string | null;
  description: string;
};

// The page reads params and looks up the wine outside <Suspense> on purpose:
// getWine has to run before anything is sent, so that /viner/finns-inte can
// answer 404 with notFound(). That makes the navigation wait on the server,
// which Next.js warns about. instant = false turns the warning off for this
// page only. Navigations to other pages are still checked.
export const instant = false;

// Every wine's slug, so that Next.js prerenders the wine pages when it builds
export async function generateStaticParams() {
  const wines = await sql<{ slug: string }[]>`select slug from products`;
  return wines.map((wine) => ({ slug: wine.slug }));
}

// One wine with its producer's name, or null if no wine has the slug.
// "use cache" saves the answer, so the page can look up the wine before it
// starts sending the response. That is what lets notFound() answer 404.
async function getWine(slug: string): Promise<Wine | null> {
  "use cache";
  const wines = await sql<Wine[]>`
    select p.id, p.slug, p.name, p.type, pr.name as producer, p.country, p.region, p.grape,
           p.vintage, p.price, p.volume_ml, p.alcohol, p.body, p.sweetness, p.tannin,
           p.acidity, p.food_pairing, p.description
    from products p
    join producers pr on pr.id = p.producer_id
    where p.slug = ${slug}
  `;
  return wines[0] ?? null;
}

// The tab shows "<name> <vintage> | Korka Upp"; the layout adds "| Korka Upp"
export async function generateMetadata({ params }: PageProps<"/viner/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const wine = await getWine(slug);
  if (!wine) {
    return { title: "Vinet hittades inte" };
  }
  return { title: wine.vintage ? `${wine.name} ${wine.vintage}` : wine.name };
}

export default async function WinePage({ params }: PageProps<"/viner/[slug]">) {
  const { slug } = await params;
  const wine = await getWine(slug);

  // No wine with this slug: show not-found.tsx with status 404
  if (!wine) {
    notFound();
  }

  // 13.5 is shown as "13,5 %"
  const alcohol = wine.alcohol
    ? `${Number(wine.alcohol).toLocaleString("sv-SE", { minimumFractionDigits: 1 })} %`
    : null;

  // Grape, volume and alcohol on one row, without the ones that are empty
  const facts = [wine.grape && `Druva: ${wine.grape}`, `${wine.volume_ml} ml`, alcohol]
    .filter(Boolean)
    .join(" · ");

  // The page's accent follows the wine's type, e.g. green for an alcohol-free wine
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" style={accentStyle(wine.type)}>
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>{wine.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[4/5]">
          <BottleImage
            name={wine.name}
            type={wine.type}
            eager
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>

        <div>
          <p className="text-sm uppercase tracking-widest text-muted">
            {wine.region ? `${wine.country} · ${wine.region}` : wine.country}
          </p>
          <h1 className="mt-3 font-semibold text-5xl">{wine.name}</h1>
          <p className="mt-3 text-lg">
            {wine.producer} · {wine.vintage ?? "Utan årgång"}
          </p>

          {/* The rating is read on every request, so a new review shows up at once */}
          <Suspense fallback={<p className="mt-3 text-sm text-muted">Hämtar omdömen…</p>}>
            <Rating productId={wine.id} />
          </Suspense>

          <p className="mt-6 leading-relaxed">{wine.description}</p>
          <p className="mt-4 text-sm">{facts}</p>

          <p className="mt-8 text-4xl">{formatPrice(wine.price)}</p>

          <div className="mt-4 flex flex-wrap items-end gap-4">
            {/* The stock changes when someone buys, so it is read on every request */}
            <Suspense fallback={null}>
              <Purchase productId={wine.id} />
            </Suspense>
            {/* The heart depends on who is logged in, so it is read on every request */}
            <Suspense fallback={null}>
              <Favorite productId={wine.id} />
            </Suspense>
          </div>

          <div className="mt-8 space-y-4 border-t border-line pt-6">
            <TasteBar label="Fyllighet" value={wine.body} />
            <TasteBar label="Sötma" value={wine.sweetness} />
            <TasteBar label="Strävhet" value={wine.tannin} />
            <TasteBar label="Fruktsyra" value={wine.acidity} />
          </div>

          {wine.food_pairing && <p className="mt-6">Passar till: {wine.food_pairing}</p>}
        </div>
      </div>

      <div className="mt-16 border-t border-line pt-10">
        <h2 className="font-display tracking-[0.02em] text-4xl">Omdömen</h2>
        {/* Depends on who is logged in and on new reviews, so it is read on every request */}
        <Suspense fallback={<p className="mt-4 text-sm text-muted">Hämtar omdömen…</p>}>
          <Reviews productId={wine.id} />
        </Suspense>
      </div>
    </section>
  );
}

// "Slutsåld" and the quantity and cart button, with the stock read on every
// request. getWine() is cached, so the stock is not read there.
async function Purchase({ productId }: { productId: number }) {
  // Wait for a real request, so the stock is never saved from an earlier visit
  await connection();

  const rows = await sql<{ stock: number }[]>`
    select stock from products where id = ${productId}
  `;
  // A wine removed while the page was loading can't be bought either
  const stock = rows[0]?.stock ?? 0;
  // "Bara 2 flaskor kvar" for 1–5 bottles, from the same fresh stock
  const lowStock = lowStockText(stock);

  return (
    <>
      {stock === 0 && <p className="w-full text-lg text-accent">Slutsåld</p>}
      {lowStock && <p className="w-full text-accent">{lowStock}</p>}
      <ProductPurchase wine={{ id: productId }} stock={stock} />
    </>
  );
}

// The heart in a square box, filled in if the logged-in customer has the wine as a favorite
async function Favorite({ productId }: { productId: number }) {
  const favoriteIds = await getFavoriteIds();

  return (
    <div className="grid size-12 place-items-center rounded-md bg-white shadow-sm">
      <FavoriteButton productId={productId} isFavorite={favoriteIds.includes(productId)} />
    </div>
  );
}

// The review form, or why it isn't shown, and the wine's reviews, newest first
async function Reviews({ productId }: { productId: number }) {
  const user = await getUser();

  // The customer's own review of the wine, to know if they have already reviewed it
  const ownReviews = user
    ? await sql`select id from reviews where user_id = ${user.id} and product_id = ${productId}`
    : [];

  // Only checked for a logged-in customer
  const purchased = user ? await hasPurchased(user.id, productId) : false;

  const reviews = await sql<
    { id: number; rating: number; text: string | null; created_at: Date; name: string | null }[]
  >`
    select r.id, r.rating, r.text, r.created_at, p.name
    from reviews r
    left join profiles p on p.id = r.user_id
    where r.product_id = ${productId}
    order by r.created_at desc
  `;

  return (
    <>
      {!user ? (
        <>
          <p className="mt-4">Har du smakat? Logga in för att skriva ett omdöme.</p>
          <Link href="/logga-in" className="mt-4 inline-block border border-line px-7 py-3">
            Logga in
          </Link>
        </>
      ) : ownReviews.length > 0 ? (
        <p className="mt-4">Du har redan recenserat det här vinet.</p>
      ) : !purchased ? (
        <p className="mt-4">Köp vinet för att kunna recensera det.</p>
      ) : (
        <ReviewForm productId={productId} />
      )}

      <ul className="mt-10 space-y-8">
        {reviews.map((review) => (
          <li key={review.id} className="max-w-2xl">
            <p className="flex items-center gap-3 text-sm">
              {/* Only the first name, e.g. "Anna" for "Anna Svensson".
                  An account without a profile has no name, and is shown as "Kund". */}
              <span className="font-medium">{review.name?.split(" ")[0] || "Kund"}</span>
              <span className="text-muted">
                {review.created_at.toLocaleDateString("sv-SE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "Europe/Stockholm",
                })}
              </span>
            </p>
            <p className="mt-1">
              <Stars rating={review.rating} />
            </p>
            {review.text && <p className="mt-2 leading-relaxed">{review.text}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

// A taste value 1–5 as five bars, where the first `value` bars are filled in.
// A taste without a value isn't shown.
function TasteBar({ label, value }: { label: string; value: number | null }) {
  if (!value) {
    return null;
  }

  const steps = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center justify-between gap-4">
      <p>{label}</p>
      <div className="flex gap-1" aria-label={`${label}: ${value} av 5`}>
        {steps.map((step) => (
          <span key={step} className={`h-2 w-9 ${step <= value ? "bg-accent" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}

// The average rating with one decimal and the number of reviews,
// e.g. "4,7/5 · 3 omdömen", or "Inga omdömen än"
async function Rating({ productId }: { productId: number }) {
  // Wait for a real request, so the rating is never saved from an earlier visit
  await connection();

  const [rating] = await sql<{ average: string | null; count: number }[]>`
    select round(avg(rating), 1) as average, count(*)::int as count
    from reviews
    where product_id = ${productId}
  `;

  if (rating.count === 0 || !rating.average) {
    return <p className="mt-3 text-sm text-muted">Inga omdömen än</p>;
  }

  const average = Number(rating.average);
  const text = `${average.toLocaleString("sv-SE", { minimumFractionDigits: 1 })}/5 · ${rating.count} ${
    rating.count === 1 ? "omdöme" : "omdömen"
  }`;

  return (
    <p className="mt-3 flex items-center gap-3 text-sm">
      {/* Hidden from screen readers, because the text next to it already says the rating */}
      <span aria-hidden="true" className="text-base">
        <Stars rating={Math.round(average)} />
      </span>
      <span>{text}</span>
    </p>
  );
}
