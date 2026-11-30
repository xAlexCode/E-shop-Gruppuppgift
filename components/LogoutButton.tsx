"use client";

import { useRouter } from "next/navigation";

// The "Log out" button. Added to /account in ticket 05.
export default function LogoutButton() {
  const router = useRouter();

  async function handleClick() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    // Refetches the header from the server so that it shows "Log in"
    router.refresh();
  }

  return (
    <button type="button" onClick={handleClick} className="text-sm underline">
      Log out
    </button>
  );
}
