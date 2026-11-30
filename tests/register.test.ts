import { afterAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";

// A new test account for every run, removed again in afterAll
const email = `test-${Date.now()}@example.com`;
const name = "test-Kund";

// Turns the response's Set-Cookie lines into a Cookie header the next request can send
function cookiesFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

function register() {
  return fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password: "test-password" }),
  });
}

afterAll(async () => {
  // profiles has "on delete cascade", so the profile is removed too
  await sql`delete from auth.users where email = ${email}`;
  await sql.end();
});

describe("A2: create an account", () => {
  it("/registrera shows the form and the link to log in", async () => {
    const response = await fetch(`${BASE_URL}/registrera`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Skapa konto");
    expect(html).toContain("Har du redan ett konto? Logga in");
  });

  it("POST /api/auth/register responds 201, and /konto shows the name", async () => {
    const response = await register();
    expect(response.status).toBe(201);

    const account = await fetch(`${BASE_URL}/konto`, {
      headers: { Cookie: cookiesFrom(response) },
    });
    const html = await account.text();
    expect(html).toContain(name);
    expect(html).toContain(email);
  });

  it("POST /api/auth/register responds 400 for an email that already exists", async () => {
    const response = await register();
    expect(response.status).toBe(400);
  });
});
