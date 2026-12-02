"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// The review form on the product page. Only shown to a customer who has bought
// the wine and hasn't reviewed it. Sends the review to POST /api/reviews.
export default function ReviewForm({ productId }: { productId: number }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        // The radio button's value is text, the API wants a number
        rating: Number(form.get("rating")),
        text: form.get("text"),
      }),
    });

    if (!response.ok) {
      const { error } = await response.json();
      setError(error);
      return;
    }

    // The server reads the page again, so the review and the new rating show up at once
    router.refresh();
  }

  const ratings = [1, 2, 3, 4, 5];

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex max-w-xl flex-col gap-5">
      <fieldset>
        <legend className="text-sm">Betyg</legend>
        <div className="mt-2 flex gap-5">
          {ratings.map((rating) => (
            <label key={rating} className="flex items-center gap-2 text-sm">
              <input type="radio" name="rating" value={rating} required className="accent-wine" />
              {rating}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-2 text-sm">
        Omdöme (valfritt)
        <textarea
          name="text"
          rows={4}
          maxLength={1000}
          className="border border-line bg-white px-3 py-3 text-ink outline-none focus:border-wine"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-wine">
          {error}
        </p>
      )}

      <button type="submit" className="self-start bg-wine px-8 py-3 text-sm font-medium text-white">
        Skicka omdöme
      </button>
    </form>
  );
}
