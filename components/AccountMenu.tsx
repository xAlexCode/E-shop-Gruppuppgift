import Link from "next/link";

// Touchpoint: the menu on every account page.
// P puts it on /konto/recensioner and O on /konto/ordrar.
const LINKS = [
  { href: "/konto", label: "Mitt konto" },
  { href: "/konto/ordrar", label: "Mina ordrar" },
  { href: "/favoriter", label: "Mina favoriter" },
  { href: "/konto/recensioner", label: "Mina recensioner" },
];

export default function AccountMenu() {
  return (
    <nav className="flex flex-col gap-3 border-b border-line pb-6 text-sm md:border-b-0 md:border-r md:pr-6 md:pb-0">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="underline-offset-4 hover:underline">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
