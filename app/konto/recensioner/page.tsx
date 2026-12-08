import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccountMenu from "@/components/AccountMenu";
import Stars from "@/components/Stars";
import { getUser } from "@/lib/auth";
import sql from "@/lib/db";

export const metadata: Metadata = {
  title: "Mina recensioner",
};

type MyReview = {
  id: number;
  rating: number;
  text: string | null;
  created_at: Date;
  name: string;
  slug: string;
};

export default function MyReviewsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted" aria-label="Brödsmulor">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <Link href="/konto">Mitt konto</Link>
        <span className="mx-3">/</span>
        <span>Mina recensioner</span>
      </nav>

      <h1 className="mt-10 page-title">Mina recensioner</h1>

      <div className="mt-10 grid gap-8 md:grid-cols-[200px_1fr]">
        <AccountMenu />
        {/* Depends on who is logged in, so it is read on every request */}
        <Suspense fallback={<p className="text-muted">Hämtar dina recensioner…</p>}>
          <ReviewList />
        </Suspense>
      </div>
    </section>
  );
}

// The logged-in customer's reviews, newest first.
// The page checks the login itself: a logged-out visitor is sent to /logga-in.
async function ReviewList() {
  const user = await getUser();

  if (!user) {
    redirect("/logga-in");
  }

  // Each review with the name and slug of the wine it is about
  const reviews = await sql<MyReview[]>`
    select r.id, r.rating, r.text, r.created_at, p.name, p.slug
    from reviews r
    join products p on p.id = r.product_id
    where r.user_id = ${user.id}
    order by r.created_at desc
  `;

  if (reviews.length === 0) {
    return (
      <div className="bg-sand px-6 py-12 text-center">
        <p className="font-semibold text-3xl">Du har inte recenserat något vin än</p>
        <Link href="/viner" className="mt-6 inline-block bg-accent px-7 py-3 text-sm font-semibold text-white">
          Se alla viner
        </Link>
      </div>
    );
  }

  return (
    <ul className="border-t border-line">
      {reviews.map((review) => (
        <li key={review.id} className="border-b border-line py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <Link href={`/viner/${review.slug}`} className="font-semibold underline-offset-4 hover:underline">
              {review.name}
            </Link>
            <time dateTime={review.created_at.toISOString()} className="text-sm text-muted">
              {review.created_at.toLocaleDateString("sv-SE", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "Europe/Stockholm",
              })}
            </time>
          </div>
          <p className="mt-1">
            <Stars rating={review.rating} />
          </p>
          {review.text && <p className="mt-2 leading-relaxed">{review.text}</p>}
        </li>
      ))}
    </ul>
  );
}
