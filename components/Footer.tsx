import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-serif text-3xl">Korka Upp.</p>
          <p className="mt-4 text-sm">For the wine. For the moments together.</p>
          <p className="mt-4 text-xs">A school project. Only for those aged 20 and over.</p>
        </div>

        <div>
          <p className="font-medium">Discover</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link href="/wines">All wines</Link></li>
            <li><Link href="/wines?type=rott">Red</Link></li>
            <li><Link href="/wines?type=vitt">White</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-medium">My Korka Upp</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link href="/account">My account</Link></li>
            <li><Link href="/cart">Your cart</Link></li>
            <li className="text-xs">Drink responsibly.</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl justify-between border-t border-muted px-4 py-4 text-xs sm:px-6">
        <p>© 2026 Korka Upp</p>
        <p>English · SEK</p>
      </div>
    </footer>
  );
}
