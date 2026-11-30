import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";

// The footer also has the link "My account", so we look for the header's own text
const HEADER_MY_ACCOUNT = '<span class="hidden sm:inline">My account</span>';

// Turns the response's Set-Cookie lines into a Cookie header the next request can send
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

describe("A1: log in and out", () => {
  it("POST /api/auth/login responds 200 with the test account, and the header shows My account", async () => {
    const response = await login(process.env.TEST_USER_EMAIL!, process.env.TEST_USER_PASSWORD!);
    expect(response.status).toBe(200);

    const home = await fetch(`${BASE_URL}/`, { headers: { Cookie: cookiesFrom(response) } });
    const html = await home.text();
    expect(html).toContain(HEADER_MY_ACCOUNT);
    expect(html).not.toContain('href="/login"');
  });

  it("POST /api/auth/login responds 401 with the wrong password", async () => {
    const response = await login(process.env.TEST_USER_EMAIL!, "wrong-password");
    expect(response.status).toBe(401);
  });

  it("POST /api/auth/logout responds 200, and the header shows Log in again", async () => {
    const loginResponse = await login(process.env.TEST_USER_EMAIL!, process.env.TEST_USER_PASSWORD!);
    const cookie = cookiesFrom(loginResponse);

    const response = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookie },
    });
    expect(response.status).toBe(200);

    // We send the old cookie again. Logout has ended the session
    // in Supabase, so it should no longer work.
    const home = await fetch(`${BASE_URL}/`, { headers: { Cookie: cookie } });
    const html = await home.text();
    expect(html).toContain('href="/login"');
    expect(html).not.toContain(HEADER_MY_ACCOUNT);
  });

  it("/login shows the form and the link to sign up", async () => {
    const response = await fetch(`${BASE_URL}/login`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Log in");
    expect(html).toContain("New here? Create an account");
  });
});
