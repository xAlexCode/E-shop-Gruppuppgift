import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

const baseUrl = "http://localhost:3000";
const ageCookie = "age_ok=1";

function openOrder(id: string, cookie: string) {
  return fetch(`${baseUrl}/order/${id}`, {
    headers: { Cookie: cookie },
    redirect: "manual",
  });
}

describe("22: Only the owner sees a guest order", () => {
  const testName = `test-guest-order-${randomUUID()}`;
  let ownerCookie: string;
  let guestId: string;
  let otherGuestId: string;
  let accountId: string;

  beforeAll(async () => {
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD,
      }),
    });
    expect(login.status).toBe(200);
    const sessionCookies = login.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
    ownerCookie = [ageCookie, ...sessionCookies].join("; ");

    const [owner] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${process.env.TEST_USER_EMAIL!}
    `;
    const orders = await sql<{ id: string }[]>`
      insert into orders (user_id, name, email, street, postal_code, city, shipping, total)
      values
        (null, ${testName}, 'test@example.com', 'Testgatan 1', '12345', 'Teststad', 69, 69),
        (null, ${testName}, 'test@example.com', 'Testgatan 1', '12345', 'Teststad', 69, 69),
        (${owner.id}, ${testName}, 'test@example.com', 'Testgatan 1', '12345', 'Teststad', 69, 69)
      returning id
    `;
    [guestId, otherGuestId, accountId] = orders.map((order) => order.id);
  });

  afterAll(async () => {
    try {
      await sql`delete from orders where name = ${testName}`;
    } finally {
      await sql.end();
    }
  });

  it("shows a guest order when the cookie holds its id", async () => {
    const response = await openOrder(guestId, `${ageCookie}; guest_order=${guestId}`);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Orderbekräftelse");
  });

  it("still shows an account order to its logged-in owner", async () => {
    const response = await openOrder(accountId, ownerCookie);
    expect(response.status).toBe(200);
  });

  it("responds 404 for a guest order without the cookie, or with another order's id", async () => {
    for (const cookie of [ageCookie, `${ageCookie}; guest_order=${otherGuestId}`]) {
      const response = await openOrder(guestId, cookie);
      expect(response.status).toBe(404);
    }
  });
});
