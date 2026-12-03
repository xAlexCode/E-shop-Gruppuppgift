import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Skapa konto",
};

// The page renders on the server. Only the form is a Client Component.
export default function RegisterPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>Skapa konto</span>
      </nav>

      <div className="mx-auto mt-12 max-w-md text-center">
        <p className="text-xs uppercase tracking-widest text-muted">Välkommen till Korka Upp</p>
        <h1 className="mt-3 font-semibold text-4xl">Bli en del av Korka Upp</h1>
      </div>

      <div className="mx-auto mt-8 max-w-md">
        <p className="border border-line px-5 py-4 text-sm text-muted">
          Det här är ett skolprojekt. Använd inte ett lösenord du har på andra sidor.
        </p>

        <RegisterForm />

        <Link
          href="/logga-in"
          className="mt-4 block border border-wine py-3 text-center text-sm underline"
        >
          Har du redan ett konto? Logga in
        </Link>
      </div>
    </section>
  );
}
