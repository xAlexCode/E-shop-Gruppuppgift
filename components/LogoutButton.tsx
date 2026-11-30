"use client";

import { useRouter } from "next/navigation";

// The "Logga ut" button. Added to /konto in ticket 05.
export default function LogoutButton() {
  const router = useRouter();

  async function handleClick() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    // Refetches the header from the server so that it shows "Logga in"
    router.refresh();
  }

  return (
    <button type="button" onClick={handleClick} className="text-sm underline">
      Logga ut
    </button>
  );
}
