import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";

// Turns the response's Set-Cookie lines into a Cookie header the next request can send
function cookiesFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

describe("A3: my profile", () => {
  it("/konto sends a logged-out visitor to /logga-in", async () => {
    const response = await fetch(`${BASE_URL}/konto`);
    const html = await response.text();

    // The page streams, so Next.js redirects with a meta tag instead of a 307
    expect(html).toContain('http-equiv="refresh" content="1;url=/logga-in"');
    expect(html).not.toContain("Medlem sedan");
  });

  it("/konto shows the test account's email, Medlem sedan and the account menu", async () => {
    const login = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD,
      }),
    });
    expect(login.status).toBe(200);

    const response = await fetch(`${BASE_URL}/konto`, {
      headers: { Cookie: cookiesFrom(login) },
    });
    expect(response.status).toBe(200);

    const html = await response.text();
    expect(html).toContain(process.env.TEST_USER_EMAIL!);
    expect(html).toContain("Medlem sedan");
    expect(html).not.toContain('content="1;url=/logga-in"');
    for (const href of ["/konto", "/konto/ordrar", "/favoriter", "/konto/recensioner"]) {
      expect(html).toContain(`href="${href}"`);
    }
  });
});
