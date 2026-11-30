import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import AccountMenu from "@/components/AccountMenu";
import LogoutButton from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "Mitt konto",
};

// The heading and the menu are static. The profile reads the login,
// so it sits in <Suspense> and streams in when it is ready.
export default function AccountPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>Mitt konto</span>
      </nav>

      <h1 className="mt-10 font-serif text-5xl">Mitt konto</h1>

      <div className="mt-10 grid gap-8 md:grid-cols-[200px_1fr]">
        <AccountMenu />
        <Suspense fallback={<p className="text-muted">Hämtar dina uppgifter…</p>}>
          <Profile />
        </Suspense>
      </div>
    </section>
  );
}

// The page checks the login itself: a visitor who isn't logged in is sent to /logga-in
async function Profile() {
  const user = await getUser();

  if (!user) {
    redirect("/logga-in");
  }

  return (
    <div>
      <p className="font-serif text-3xl">{user.name}</p>
      <p className="mt-2 text-muted">{user.email}</p>
      <p className="mt-2 text-sm text-muted">
        Medlem sedan{" "}
        {user.createdAt.toLocaleDateString("sv-SE", { year: "numeric", month: "long", day: "numeric" })}
      </p>
      <div className="mt-8">
        <LogoutButton />
      </div>
    </div>
  );
}
