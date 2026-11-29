"use client";

import { useRouter } from "next/navigation";

// Knappen "Logga ut". Läggs på /konto i ticket 05.
export default function LogoutButton() {
  const router = useRouter();

  async function handleClick() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    // Hämtar om headern från servern så att den visar "Logga in"
    router.refresh();
  }

  return (
    <button type="button" onClick={handleClick} className="text-sm underline">
      Logga ut
    </button>
  );
}
