import Link from "next/link";

// Temporary home page. P builds the real home page in ticket 08.
export default function Home() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h1 className="font-serif text-5xl sm:text-6xl">
        Good wine.
        <br />
        Fine moments.
      </h1>
      <Link href="/wines" className="mt-8 inline-block underline">
        Explore all wines
      </Link>
    </section>
  );
}
