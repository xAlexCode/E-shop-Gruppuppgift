import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import sql from "@/lib/db";
import FavoriteButton from "@/components/FavoriteButton";
import { ProductPurchase } from "@/components/AddToCartButton";
import { getFavoriteIds } from "@/lib/favorites";

type Wine = {
  id: number;
  slug: string;
  name: string;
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
  image_url: string;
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
    select p.id, p.slug, p.name, pr.name as producer, p.country, p.region, p.grape,
           p.vintage, p.price, p.volume_ml, p.alcohol, p.body, p.sweetness, p.tannin,
           p.acidity, p.food_pairing, p.description, p.image_url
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

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>{wine.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[9/10] bg-sand">
          <Image
            src={wine.image_url}
            alt={wine.name}
            fill
            loading="eager"
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain p-10"
          />
        </div>

        <div>
          <p className="text-sm uppercase tracking-widest text-muted">
            {wine.region ? `${wine.country} · ${wine.region}` : wine.country}
          </p>
          <h1 className="mt-3 font-serif text-5xl">{wine.name}</h1>
          <p className="mt-3 text-lg">
            {wine.producer} · {wine.vintage ?? "Utan årgång"}
          </p>

          {/* The rating is read on every request, so a new review shows up at once */}
          <Suspense fallback={<p className="mt-3 text-sm text-muted">Hämtar omdömen…</p>}>
            <Rating productId={wine.id} />
          </Suspense>

          <p className="mt-6 leading-relaxed">{wine.description}</p>
          <p className="mt-4 text-sm">{facts}</p>

          <p className="mt-8 text-4xl">{`${wine.price} kr`}</p>

          <div className="mt-4 flex flex-wrap items-end gap-4">
            <ProductPurchase wine={{ id: wine.id }} />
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
    </section>
  );
}

// The heart in a square box, filled in if the logged-in customer has the wine as a favorite
async function Favorite({ productId }: { productId: number }) {
  const favoriteIds = await getFavoriteIds();

  return (
    <div className="grid size-14 place-items-center border border-line">
      <FavoriteButton productId={productId} isFavorite={favoriteIds.includes(productId)} />
    </div>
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
          <span key={step} className={`h-2 w-9 ${step <= value ? "bg-wine" : "bg-line"}`} />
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
  const stars = [1, 2, 3, 4, 5];

  return (
    <p className="mt-3 flex items-center gap-3 text-sm">
      <span aria-hidden="true" className="text-base">
        {stars.map((star) => (
          <span key={star} className={star <= Math.round(average) ? "text-wine" : "text-line"}>
            ★
          </span>
        ))}
      </span>
      <span>{text}</span>
    </p>
  );
}
