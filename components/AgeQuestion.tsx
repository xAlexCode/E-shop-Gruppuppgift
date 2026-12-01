"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AgeQuestion() {
  const router = useRouter();
  const [declined, setDeclined] = useState(false);

  async function confirmAge() {
    const response = await fetch("/api/age-confirmation", { method: "POST" });

    if (response.ok) {
      router.refresh();
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-question"
        className="w-full max-w-md border border-line bg-cream p-8 text-center"
      >
        {declined ? (
          <h2 id="age-question" role="alert" className="font-serif text-3xl">
            Du behöver vara 20 år för att besöka sidan.
          </h2>
        ) : (
          <>
            <h2 id="age-question" className="font-serif text-3xl">
              Du måste ha fyllt 20 år för att handla vin. Har du fyllt 20?
            </h2>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={confirmAge}
                className="cursor-pointer bg-wine px-8 py-3 font-semibold text-cream"
              >
                Ja
              </button>
              <button
                type="button"
                onClick={() => setDeclined(true)}
                className="cursor-pointer border border-line px-8 py-3 font-semibold"
              >
                Nej
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
