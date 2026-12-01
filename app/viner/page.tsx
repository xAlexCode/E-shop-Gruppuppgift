import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import sql from "@/lib/db";
import ProductCard, { type ProductCardWine } from "@/components/ProductCard";
import { getFavoriteIds } from "@/lib/favorites";

export const metadata: Metadata = {
  title: "Alla viner",
};

// The heading is static. The list reads the database, so it sits in
// <Suspense> and streams in when the query is done (Cache Components).
export default function WinesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>Alla viner</span>
      </nav>

      <p className="mt-10 text-xs uppercase tracking-widest text-wine">Hitta din nästa favorit</p>
      <h1 className="mt-3 font-serif text-5xl">Alla viner</h1>
      <p className="mt-4 text-muted">
        Handplockade viner från passionerade producenter. Vilket blir ditt?
      </p>

      <Suspense fallback={<p className="mt-10 text-muted">Hämtar viner…</p>}>
        <WineList />
      </Suspense>
    </section>
  );
}

// Every wine with its producer's name, sorted by name A–Ö
async function WineList() {
  const wines = await sql<ProductCardWine[]>`
    select p.id, p.slug, p.name, p.type, p.country, p.vintage, p.price, p.image_url,
           pr.name as producer
    from products p
    join producers pr on pr.id = p.producer_id
    order by p.name
  `;
  // The logged-in customer's favorites, so their hearts are filled in
  const favoriteIds = await getFavoriteIds();

  return (
    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {wines.map((wine) => (
        <ProductCard key={wine.id} wine={wine} isFavorite={favoriteIds.includes(wine.id)} />
      ))}
    </div>
  );
}
