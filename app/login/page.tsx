import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
};

// The page renders on the server. Only the form is a Client Component.
export default function LoginPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Home</Link>
        <span className="mx-3">/</span>
        <span>Log in</span>
      </nav>

      <div className="mx-auto mt-12 max-w-md text-center">
        <p className="text-xs uppercase tracking-widest text-muted">Welcome back</p>
        <h1 className="mt-3 font-serif text-4xl">Log in to Korka Upp</h1>
      </div>

      <div className="mx-auto mt-8 max-w-md">
        <p className="bg-sand px-5 py-4 text-sm text-muted">
          This is a school project. Do not use a password you use on other sites.
        </p>

        <LoginForm />

        <Link
          href="/register"
          className="mt-4 block border border-wine py-3 text-center text-sm underline"
        >
          New here? Create an account
        </Link>
      </div>
    </section>
  );
}
