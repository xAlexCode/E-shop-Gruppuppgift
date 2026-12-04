// Owner: Users. The Resend adapter: the only code in the shop that talks to Resend.
// It is only used on the server, because RESEND_API_KEY must never reach the browser.

type Email = {
  to: string;
  subject: string;
  html: string;
  idempotencyKey: string;
};

// Sends one email and returns Resend's id for it.
// The same idempotency key within 24 hours gives the same id and no new email.
// Throws when Resend doesn't answer within 5 seconds or says no, for example to a wrong key.
export async function sendEmail(email: Email): Promise<string> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": email.idempotencyKey,
    },
    body: JSON.stringify({
      // Without our own domain, Resend only lets us send from this address.
      from: "Korka Upp <onboarding@resend.dev>",
      to: email.to,
      subject: email.subject,
      html: email.html,
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`Resend answered ${response.status}`);
  }

  const data: { id: string } = await response.json();
  return data.id;
}
