import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import sql from "@/lib/db";
import { getUser } from "@/lib/auth";
import FavoriteRow from "@/components/FavoriteRow";
import type { ProductCardWine } from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Dina favoriter",
};

// The heading is static. The list reads the login and the database,
// so it sits in <Suspense> and streams in when it is ready.
export default function FavoritesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>Favoriter</span>
      </nav>

      <h1 className="mt-10 page-title">Dina favoriter</h1>

      <Suspense fallback={<p className="mt-10 text-muted">Hämtar dina favoriter…</p>}>
        <FavoriteList />
      </Suspense>
    </section>
  );
}

// The page checks the login itself: a visitor who isn't logged in is sent to /logga-in
async function FavoriteList() {
  const user = await getUser();

  if (!user) {
    redirect("/logga-in");
  }

  // The customer's favorite wines with their producer's name, the latest saved first
  const wines = await sql<ProductCardWine[]>`
    select p.id, p.slug, p.name, p.type, p.country, p.vintage, p.price, p.stock, p.image_url,
           pr.name as producer
    from favorites f
    join products p on p.id = f.product_id
    join producers pr on pr.id = p.producer_id
    where f.user_id = ${user.id}
    order by f.created_at desc
  `;

  // No favorites yet: the empty state from the mockup
  if (wines.length === 0) {
    return (
      <div className="mt-10 bg-sand px-6 py-12 text-center">
        <p className="font-semibold text-3xl">Dina framtida favoriter väntar.</p>
        <p className="mt-4">Tryck på hjärtat vid ett vin för att spara det här.</p>
        <Link
          href="/viner"
          className="mt-6 inline-block bg-accent px-7 py-3 text-sm font-semibold text-white"
        >
          Hitta en favorit
        </Link>
      </div>
    );
  }

  // One row per wine, like the cart, so the list is easy to get an overview of.
  // One column on a phone, two side by side from md and up.
  return (
    <div className="mt-10 grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-12">
      {wines.map((wine) => (
        <FavoriteRow key={wine.id} wine={wine} />
      ))}
    </div>
  );
}
