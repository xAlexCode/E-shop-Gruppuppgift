import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CheckoutForm from "@/components/CheckoutForm";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Kassan" };

export default function CheckoutPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 page-title">Kassan</h1>
      <p className="mb-6 border border-line p-4 text-sm">
        Det här är en demo. Betalningarna är simulerade.
      </p>
      <Suspense fallback={<p role="status">Hämtar kassan…</p>}>
        <Checkout />
      </Suspense>
    </section>
  );
}

async function Checkout() {
  const user = await getUser();

  return (
    <>
      {!user && (
        <nav aria-label="Kundval" className="mb-6 flex flex-wrap gap-3 text-sm">
          <a href="#kassans-uppgifter" className="bg-wine px-5 py-3 font-semibold text-cream">
            Fortsätt som gäst
          </a>
          <Link href="/logga-in" className="border border-line px-5 py-3">Logga in</Link>
        </nav>
      )}
      <CheckoutForm name={user?.name ?? ""} email={user?.email ?? ""} />
    </>
  );
}
