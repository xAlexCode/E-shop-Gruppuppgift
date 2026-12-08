import Link from "next/link";

// Owner: Products. The page links under the wines on /sok and /viner.
// pageUrl gives the address of a page, so each page keeps its own search or filters.
// The links get the accent colour and an underline on hover (the underline shows
// even when the accent is anthracite, like the text), and a ring in the accent
// colour when focused with Tab.
const pageLink =
  "border border-ink px-4 py-2 transition-colors underline-offset-4 hover:border-accent hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Pagination({
  page,
  totalPages,
  pageUrl,
}: {
  page: number;
  totalPages: number;
  pageUrl: (page: number) => string;
}) {
  return (
    <nav aria-label="Sidor" className="mt-12 flex items-center justify-center gap-6 text-sm">
      {page > 1 && (
        <Link href={pageUrl(page - 1)} className={pageLink}>
          ← Föregående
        </Link>
      )}
      <p>{`Sida ${page} av ${totalPages}`}</p>
      {page < totalPages && (
        <Link href={pageUrl(page + 1)} className={pageLink}>
          Nästa →
        </Link>
      )}
    </nav>
  );
}

// A page that doesn't exist, like ?page=99 or ?page=abc, with a link to page 1
export function PageNotFound({ href }: { href: string }) {
  return (
    <div className="mt-10">
      <p className="font-semibold text-3xl">Sidan finns inte</p>
      <Link href={href} className="mt-4 inline-block underline">
        Till första sidan
      </Link>
    </div>
  );
}
