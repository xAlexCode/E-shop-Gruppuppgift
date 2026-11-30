import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";

describe("the home page", () => {
  it("responds 200 and shows the header with Korka Upp", async () => {
    const response = await fetch(`${BASE_URL}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Korka Upp");
    expect(html).toContain('href="/wines?type=rott"');
  });
});
