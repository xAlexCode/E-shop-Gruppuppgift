"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function AgeQuestion() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function preventCancel(event: Event) {
      event.preventDefault();
    }

    dialog.addEventListener("cancel", preventCancel);
    dialog.showModal();

    return () => {
      dialog.removeEventListener("cancel", preventCancel);
      dialog.close();
    };
  }, []);

  async function confirmAge() {
    const response = await fetch("/api/age-confirmation", { method: "POST" });

    if (response.ok) {
      router.refresh();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="none"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
        }
      }}
      aria-labelledby="age-question"
      className="m-auto w-[calc(100%-2rem)] max-w-md border border-line bg-cream p-8 text-center backdrop:bg-ink/60"
    >
      {declined ? (
        <h2 id="age-question" role="alert" className="font-semibold text-3xl">
          Du behöver vara 20 år för att besöka sidan.
        </h2>
      ) : (
        <>
          <h2 id="age-question" className="font-semibold text-3xl">
            Du måste ha fyllt 20 år för att handla vin. Har du fyllt 20?
          </h2>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={confirmAge}
              className="cursor-pointer bg-accent px-8 py-3 font-semibold text-cream"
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
    </dialog>
  );
}
