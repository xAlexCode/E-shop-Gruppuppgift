import Link from "next/link";

// Shown with status 404 when /viner/[slug] has no wine with that slug
export default function WineNotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs uppercase tracking-widest text-accent">404</p>
      <h1 className="mt-3 font-semibold text-5xl">Vinet hittades inte</h1>
      <p className="mt-4 text-muted">Vi hittar inget vin på den här adressen.</p>
      <Link
        href="/viner"
        className="mt-8 inline-block bg-accent px-6 py-3 text-white hover:opacity-90"
      >
        Se alla viner
      </Link>
    </section>
  );
}
