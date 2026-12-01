"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Touchpoint: the heart that saves a wine as a favorite, or removes it.
// Used on the wine cards and on the product page.
export default function FavoriteButton({
  productId,
  isFavorite,
}: {
  productId: number;
  isFavorite: boolean;
}) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(isFavorite);

  async function toggleFavorite() {
    // A favorite is removed, otherwise the wine is saved
    const response = favorite
      ? await fetch(`/api/favorites/${productId}`, { method: "DELETE" })
      : await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

    // Not logged in: the customer logs in first
    if (response.status === 401) {
      router.push("/logga-in");
      return;
    }

    if (response.ok) {
      setFavorite(!favorite);
      // The server reads the page again, so a removed wine disappears from /favoriter
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      aria-pressed={favorite}
      aria-label={favorite ? "Ta bort från favoriter" : "Spara som favorit"}
      className="cursor-pointer p-2 text-wine"
    >
      {/* The same heart as in the header, filled in when the wine is a favorite */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill={favorite ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
      </svg>
    </button>
  );
}
