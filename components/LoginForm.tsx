"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// The form on /logga-in. Sends the details to POST /api/auth/login
// and sends the customer to /konto, or shows the error.
export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });

    if (!response.ok) {
      setError("Fel mejl eller lösenord");
      return;
    }

    router.push("/konto");
    // Refetches the header from the server so that it shows "Mitt konto"
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-sm">
        E-post
        <input
          type="email"
          name="email"
          required
          className="border border-line bg-white px-3 py-3 text-ink outline-none focus:border-wine"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm">
        Lösenord
        <input
          type="password"
          name="password"
          required
          className="border border-line bg-white px-3 py-3 text-ink outline-none focus:border-wine"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-wine">
          {error}
        </p>
      )}

      <button type="submit" className="bg-wine py-3 text-sm font-medium text-white">
        Logga in
      </button>
    </form>
  );
}
