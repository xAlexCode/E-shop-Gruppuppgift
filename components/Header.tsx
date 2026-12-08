import Link from "next/link";
import { Suspense } from "react";
import { WINE_TYPES } from "@/lib/wine-types";
import { getUser } from "@/lib/auth";
import CartCount from "./CartCount";

// The header's links are underlined on hover and on Tab focus. The text is already
// anthracite, like the accent, so a change of colour wouldn't show.
const hoverLink = "underline-offset-4 hover:underline focus-visible:underline";

// The icon links (Favoriter, the account and the cart). The icons are drawn with
// currentColor, so they change with the text.
const iconLink = `flex items-center ${hoverLink}`;

export default function Header() {
  return (
    <header className="border-b border-line">
      <p className="bg-accent px-4 py-2 text-center text-xs text-white sm:text-sm">
        Noggrant utvalda viner. Stora och små ögonblick.
        <span className="mx-3">|</span>
        Fast frakt 59 kr
      </p>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-5 sm:px-6">
        <Link href="/" className="font-display text-[2.5rem] tracking-[0.02em] sm:text-5xl">
          Korka Upp<span className="text-wine">.</span>
        </Link>

        <form
          action="/sok"
          method="get"
          className="search-box order-last w-full gap-2 md:order-none md:mx-auto md:w-80"
        >
          <SearchIcon />
          <input
            type="search"
            name="q"
            placeholder="Sök vin, druva eller producent"
            aria-label="Sök vin, druva eller producent"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </form>

        <nav className="ml-auto flex items-center gap-5 text-sm md:ml-0">
          <Link href="/favoriter" className={`${iconLink} gap-2`}>
            <HeartIcon />
            <span className="hidden sm:inline">Favoriter</span>
          </Link>
          {/* The account link reads the login and shows up when it is ready.
              Meanwhile only the icon is shown; the rest of the header doesn't wait. */}
          <Suspense fallback={<UserIcon />}>
            <AccountLink />
          </Suspense>
          <Link href="/varukorg" className={`${iconLink} gap-1`} aria-label="Varukorg">
            <BagIcon />
            <CartCount />
          </Link>
        </nav>
      </div>

      {/* The type menu scrolls sideways on mobile instead of wrapping */}
      <nav className="mx-auto flex max-w-6xl gap-6 overflow-x-auto whitespace-nowrap border-t border-line px-4 py-3 text-sm sm:px-6">
        <Link href="/viner" className={`font-medium ${hoverLink}`}>
          Alla viner
        </Link>
        {WINE_TYPES.map((type) => (
          <Link key={type.value} href={`/viner?typ=${type.value}`} className={hoverLink}>
            {type.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

// A logged-in customer sees "Mitt konto", everyone else "Logga in"
async function AccountLink() {
  const user = await getUser();

  if (user) {
    return (
      <Link href="/konto" className={`${iconLink} gap-2`}>
        <UserIcon />
        <span className="hidden sm:inline">Mitt konto</span>
      </Link>
    );
  }

  return (
    <Link href="/logga-in" className={`${iconLink} gap-2`}>
      <UserIcon />
      <span className="hidden sm:inline">Logga in</span>
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="ml-2.5 shrink-0">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 8h14l-1 13H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
