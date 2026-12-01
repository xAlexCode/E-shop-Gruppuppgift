import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";
const QUESTION = "Du måste ha fyllt 20 år för att handla vin. Har du fyllt 20?";

describe("O5: the age question", () => {
  it("shows a blocking dialog with Ja and Nej without a cookie", async () => {
    const response = await fetch(`${BASE_URL}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain('role="dialog"');
    expect(html).toMatch(/<div[^>]*\sinert=""/);
    expect(html).toContain(QUESTION);
    expect(html).toContain(">Ja</button>");
    expect(html).toContain(">Nej</button>");
    expect(response.headers.getSetCookie().some((cookie) => cookie.startsWith("age_ok="))).toBe(false);
  });

  it("sets a site-wide cookie for 30 days when confirming age", async () => {
    const response = await fetch(`${BASE_URL}/api/age-confirmation`, { method: "POST" });
    const cookie = response.headers.getSetCookie().find((value) => value.startsWith("age_ok=")) ?? "";

    expect(response.status).toBe(204);
    expect(cookie).toMatch(/^age_ok=1;/);
    expect(cookie).toMatch(/;\s*Max-Age=2592000(?:;|$)/i);
    expect(cookie).toMatch(/;\s*Path=\/(?:;|$)/i);

    const reload = await fetch(`${BASE_URL}/`, {
      headers: { Cookie: cookie.split(";")[0] },
    });

    expect(reload.status).toBe(200);
    expect(await reload.text()).not.toContain(QUESTION);
  });

  it("omits the question from the server response with age_ok=1", async () => {
    const response = await fetch(`${BASE_URL}/`, {
      headers: { Cookie: "age_ok=1" },
    });
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).not.toContain(QUESTION);
    expect(html).not.toContain('role="dialog"');
  });
});
