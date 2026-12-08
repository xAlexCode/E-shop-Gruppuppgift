"use client";

import { useState } from "react";

// Touchpoint: "Skicka igen" on a paid order in /konto/ordrar.
// Sends the order confirmation again and shows how it went.
export default function ResendEmailButton({ orderId }: { orderId: string }) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  async function resend() {
    setSending(true);
    setMessage("");

    try {
      const response = await fetch(`/api/orders/${orderId}/resend-email`, { method: "POST" });

      if (response.ok) {
        setMessage("Mejlet är skickat");
      } else if (response.status === 429) {
        setMessage("Vänta en minut innan du skickar igen.");
      } else {
        setMessage("Mejlet kunde inte skickas just nu.");
      }
    } catch {
      // No answer at all, for example without internet
      setMessage("Mejlet kunde inte skickas just nu.");
    }

    setSending(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={resend}
        disabled={sending}
        className="cursor-pointer border border-accent px-4 py-2 text-sm font-semibold text-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? "Skickar…" : "Skicka igen"}
      </button>
      <p role="status" className="text-sm text-muted">
        {message}
      </p>
    </div>
  );
}
