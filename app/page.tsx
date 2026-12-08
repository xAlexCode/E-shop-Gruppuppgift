import Image from "next/image";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import sql from "@/lib/db";
import BottleImage from "@/components/BottleImage";
import ProductCard, { type ProductCardWine } from "@/components/ProductCard";
import { getFavoriteIds } from "@/lib/favorites";
import { WINE_TYPES } from "@/lib/wine-types";

// The colour of the wine in each type's glass, keyed by the type's value
const GLASS_COLORS: Record<string, string> = {
  rott: "#6a1f35",
  vitt: "#e6d79a",
  rose: "#e7a3a0",
  mousserande: "#e9d58c",
  dessert: "#c9953f",
  orange: "#d98a3a",
  alkoholfritt: "#b7c7a5",
};

// The two collection cards. The first uses the filters on /viner (ticket 06),
// the second the search on /sok (ticket 29).
// bottle: which of our bottle illustrations the card shows. The grill card has the
// rosé bottle: most grill wines are red, but De Casta Rosado goes with "grillat"
// too, and the two cards look different.
const COLLECTIONS = [
  {
    eyebrow: "Fynd att upptäcka",
    title: "Stora röda. Små priser.",
    text: "Våra bästa röda för 100–150 kr",
    href: "/viner?typ=rott&pris=100-150",
    bottle: "rott",
    background: "bg-[#ece1da]",
  },
  {
    eyebrow: "Smakfulla möten",
    title: "Goda viner. Glödande kvällar.",
    text: "Hitta vinet till grillmiddagen",
    href: "/sok?q=grill",
    bottle: "rose",
    background: "bg-[#e1e5dc]",
  },
];

// Everything except the newest wines is static and shown right away.
// The wines read the database and the login cookie, so they sit in <Suspense>
// and stream in when they are ready, like WineList on /viner.
export default function Home() {
  return (
    <>
      <Hero />

      {/* pt-12 (48 px) gives a little more space under the hero than above its
          content (its pt-10, 40 px), and still lets the wine glass buttons and
          their names show above the fold at 1280 × 800 */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        {/* No visible heading, but a screen reader still gets one for the section */}
        <h2 className="sr-only">Vintyper</h2>

        <ul className="grid grid-cols-4 gap-y-8 sm:grid-cols-7">
          {WINE_TYPES.map((type) => (
            <li key={type.value}>
              {/* On hover the circle lifts 2 px and glows in its wine type's accent
                  colour (--glow, the same as accentStyle gives), like the buttons. The
                  pale glass colours would barely show as a glow. With
                  prefers-reduced-motion only the glow shows. */}
              <Link href={`/viner?typ=${type.value}`} className="group flex flex-col items-center gap-3 text-sm">
                <span
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-sand shadow-sm transition-[box-shadow,transform] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_16px_color-mix(in_srgb,var(--glow)_35%,transparent)] motion-reduce:group-hover:translate-y-0 sm:h-20 sm:w-20"
                  style={{ "--glow": type.accent } as CSSProperties}
                >
                  <WineGlass color={GLASS_COLORS[type.value]} />
                </span>
                {type.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-accent">Utvalt med omsorg</p>
            <h2 className="mt-3 font-display tracking-[0.02em] text-4xl">Nytt i sortimentet</h2>
          </div>
          <Link href="/viner" className="border-b border-ink pb-1 text-sm">
            Se alla viner →
          </Link>
        </div>

        <Suspense fallback={<p className="mt-10 text-muted">Hämtar viner…</p>}>
          <NewestWines />
        </Suspense>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-20 sm:px-6 md:grid-cols-2">
        {COLLECTIONS.map((collection) => (
          <Link
            key={collection.href}
            href={collection.href}
            className={`relative flex min-h-56 overflow-hidden rounded-md p-8 sm:p-10 ${collection.background}`}
          >
            <div className="relative z-10 max-w-[65%]">
              <p className="text-xs uppercase tracking-widest">{collection.eyebrow}</p>
              <h3 className="mt-4 font-display tracking-[0.02em] text-3xl">{collection.title}</h3>
              <p className="mt-4 text-sm">{collection.text} →</p>
            </div>
            {/* The box must be 4:5 like the image, so the name lands on the label.
                top-1/2 and -translate-y-1/2 centre it in the card's height,
                however tall the text makes the card. */}
            <div className="absolute top-1/2 -right-4 aspect-[4/5] w-40 -translate-y-1/2 rotate-12">
              <BottleImage name="Korka Upp" type={collection.bottle} sizes="160px" decorative />
            </div>
          </Link>
        ))}
      </section>

      <section className="px-4 pb-20 text-center">
        <p className="text-xs uppercase tracking-widest">Mer än bara vin</p>
        <h2 className="mt-4 font-display tracking-[0.02em] text-4xl">En god historia i varje flaska.</h2>
        <p className="mx-auto mt-6 max-w-xl text-muted">
          Vi tror på vin med personlighet. På nyfikna vinmakare, långa middagar och upptäckten
          av en ny favorit. Välkommen till Korka Upp.
        </p>
      </section>
    </>
  );
}

// The hero: the still life next to the text, straight on the paper.
// The search field is a plain GET form, so "rioja" leads to /sok?q=rioja,
// even without JavaScript.
// From lg the text and the image are two columns, centred vertically. The text
// column is a little wider (1.1fr), so "Fina ögonblick." stays on one line at 1024 px.
// On mobile the image sits under the text in full width.
// From lg the image is wider than its column and grows to the right, past the
// content's edge. overflow-x-clip on the section cuts it off at the window's edge,
// so there is never a horizontal scroll (unlike overflow-hidden, it doesn't
// make the section a scroll container).
// The selling points are one list, so their text is in the HTML only once and a
// screen reader reads them as a list. Below lg they are a row under the image.
// From lg they are speech bubbles on top of the image (hero-bubble in globals.css),
// placed in % of the box around the image, so they follow it when it scales.
// Each bubble has two layers: the <li> is placed and sways while the pointer is
// over the image (group), and the <span> inside is the white box that pops in.
// pt-10 and no bottom padding: the space under the hero's content is the wine
// types' pt-12 below (48 px).
function Hero() {
  return (
    <section className="overflow-x-clip">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="font-display tracking-[0.02em] text-5xl sm:text-7xl">
            Gott vin.
            <br />
            Fina ögonblick.
          </h1>
          <p className="mt-6 max-w-sm text-muted">
            Från vardagsmiddagen till det stora firandet. Upptäck viner att längta efter.
          </p>

          <form action="/sok" method="get" className="search-box mt-8 max-w-md">
            <input
              type="search"
              name="q"
              placeholder="Hitta ditt nästa favoritvin"
              aria-label="Hitta ditt nästa favoritvin"
              className="w-full bg-transparent px-4 text-sm outline-none placeholder:text-muted"
            />
            <button type="submit" aria-label="Sök" className="btn-primary">
              →
            </button>
          </form>
        </div>

        {/* The image is decorative, so alt="" and a screen reader skips it. It has
            a transparent background, so the paper shows through. preload replaces
            priority in Next.js 16: the image is above the fold.
            sizes: from xl the box is 116% of its column, which is at most about
            507px wide (1/2.1 of max-w-6xl minus padding and gap), so at most 590px.
            116% keeps the whole scene inside the window at 1280px. From lg to xl
            it is the column's width (at most about 570px), so at 1024px the image
            isn't cut off at the window's edge. Below lg it is the full width. */}
        <div className="group relative lg:w-full xl:w-[116%] xl:max-w-none">
          <Image
            src="/hero-still-life.webp"
            alt=""
            width={973}
            height={703}
            preload
            sizes="(min-width: 1280px) 590px, (min-width: 1024px) 570px, 100vw"
            className="h-auto w-full"
          />
          <ul className="mt-8 flex flex-col items-center justify-center gap-3 text-sm sm:flex-row sm:gap-16 lg:mt-0">
            {/* Points at the man pouring wine on the ladder */}
            <li className="hero-bubble hero-bubble-ladder">
              <span className="hero-bubble-box">
                <span aria-hidden="true" className="lg:hidden">✓ </span>
                Handplockat av vinälskare
              </span>
            </li>
            {/* Points at the person cutting the bread */}
            <li className="hero-bubble hero-bubble-bread">
              <span className="hero-bubble-box">
                <span aria-hidden="true" className="lg:hidden">✓ </span>
                Små producenter, stora smaker
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

// The four most recently added wines as cards
async function NewestWines() {
  const wines = await sql<ProductCardWine[]>`
    select p.id, p.slug, p.name, p.type, p.country, p.vintage, p.price, p.stock, p.image_url,
           pr.name as producer
    from products p
    join producers pr on pr.id = p.producer_id
    order by p.created_at desc
    limit 4
  `;

  // The logged-in customer's favorites, so their hearts are filled in
  const favoriteIds = await getFavoriteIds();

  return (
    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {wines.map((wine) => (
        <ProductCard key={wine.id} wine={wine} isFavorite={favoriteIds.includes(wine.id)} />
      ))}
    </div>
  );
}

// A wine glass drawn with SVG. Only the colour of the wine changes per type.
function WineGlass({ color }: { color: string }) {
  return (
    <svg width="28" height="36" viewBox="0 0 28 36" fill="none" aria-hidden="true">
      {/* The wine in the lower half of the bowl */}
      <path d="M5 10h18c0 6-4 10-9 10s-9-4-9-10Z" fill={color} />
      {/* The bowl, the stem and the foot */}
      <path
        d="M5 2h18v8c0 6-4 10-9 10S5 16 5 10V2Zm9 18v12m-6 0h12"
        stroke="#2a2926"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
