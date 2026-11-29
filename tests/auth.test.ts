import { describe, expect, it } from "vitest";

// Kräver att `npm run dev` är igång.
const BASE_URL = "http://localhost:3000";

// Footern har också länken "Mitt konto", så vi letar efter headerns egen text
const HEADER_MITT_KONTO = '<span class="hidden sm:inline">Mitt konto</span>';

// Gör om svarets Set-Cookie-rader till en Cookie-header som nästa anrop kan skicka med
function cookiesFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

function login(email: string, password: string) {
  return fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

describe("A1: logga in och ut", () => {
  it("POST /api/auth/login svarar 200 med testkontot, och headern visar Mitt konto", async () => {
    const response = await login(process.env.TEST_USER_EMAIL!, process.env.TEST_USER_PASSWORD!);
    expect(response.status).toBe(200);

    const home = await fetch(`${BASE_URL}/`, { headers: { Cookie: cookiesFrom(response) } });
    const html = await home.text();
    expect(html).toContain(HEADER_MITT_KONTO);
    expect(html).not.toContain('href="/logga-in"');
  });

  it("POST /api/auth/login svarar 401 med fel lösenord", async () => {
    const response = await login(process.env.TEST_USER_EMAIL!, "fel-losenord");
    expect(response.status).toBe(401);
  });

  it("POST /api/auth/logout svarar 200, och headern visar Logga in igen", async () => {
    const loginResponse = await login(process.env.TEST_USER_EMAIL!, process.env.TEST_USER_PASSWORD!);
    const cookie = cookiesFrom(loginResponse);

    const response = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookie },
    });
    expect(response.status).toBe(200);

    // Vi skickar med den gamla cookien igen. Logout har avslutat sessionen
    // hos Supabase, så den ska inte fungera längre.
    const home = await fetch(`${BASE_URL}/`, { headers: { Cookie: cookie } });
    const html = await home.text();
    expect(html).toContain('href="/logga-in"');
    expect(html).not.toContain(HEADER_MITT_KONTO);
  });

  it("/logga-in visar formuläret och länken till registrering", async () => {
    const response = await fetch(`${BASE_URL}/logga-in`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Logga in");
    expect(html).toContain("Ny här? Skapa ett konto");
  });
});
