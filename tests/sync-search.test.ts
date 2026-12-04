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

function postSync(cookie = "") {
  return fetch(`${BASE_URL}/api/admin/sync-search`, { method: "POST", headers: { Cookie: cookie } });
}

// Both tests stop before the route calls Algolia, so they never send a wine there.
// 200 and 503 need the admin account and a broken key, and are checked by hand.
describe("P9: send all wines to Algolia", () => {
  it("POST /api/admin/sync-search without a login responds 401", async () => {
    const response = await postSync();
    expect(response.status).toBe(401);
  });

  it("POST /api/admin/sync-search logged in as the test customer responds 403", async () => {
    const login = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD,
      }),
    });
    expect(login.status).toBe(200);

    const response = await postSync(cookiesFrom(login));
    expect(response.status).toBe(403);
  });
});
