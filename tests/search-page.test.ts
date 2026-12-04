import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running, and `npm run sync:search` to have been run.
// The tests only search Algolia, so they never send anything to it. The numbers
// come from the shop's wines in Algolia: 40 wines (7 pages), and 7 hits for "grill" (2 pages).
// When Algolia doesn't answer is checked by hand: it needs a wrong key in .env.
const BASE_URL = "http://localhost:3000";

async function getPage(path: string) {
  const response = await fetch(`${BASE_URL}${path}`);
  const html = await response.text();
  return { response, html };
}

// The number of cards: each card has two links to its wine (the image and the name)
function countCards(html: string) {
  const slugs = [...html.matchAll(/href="\/viner\/([^"]+)"/g)].map((match) => match[1]);
  return new Set(slugs).size;
}

describe("P7: search with pages", () => {
  it("the search fields in the header and the hero lead to /sok", async () => {
    const { html } = await getPage("/");

    expect(html.match(/action="\/sok"/g)).toHaveLength(2);
  });

  it("/sok?q=grill shows 6 wines, Sida 1 av 2 and Nästa, without Föregående", async () => {
    const { response, html } = await getPage("/sok?q=grill");

    expect(response.status).toBe(200);
    expect(countCards(html)).toBe(6);
    expect(html).toContain("Sida 1 av 2");
    // React writes & as &amp; inside an attribute
    expect(html).toMatch(/href="\/sok\?q=grill&amp;page=2"[^>]*>Nästa/);
    expect(html).not.toContain("Föregående");
  });

  it("/sok?q=grill&page=2 shows Föregående, keeps grill in the search field, and has no Nästa", async () => {
    const { html } = await getPage("/sok?q=grill&page=2");

    expect(countCards(html)).toBe(1);
    expect(html).toMatch(/href="\/sok\?q=grill"[^>]*>← Föregående/);
    expect(html).toMatch(/<input[^>]*value="grill"/);
    expect(html).not.toContain("Nästa");
  });

  it("/sok without a search term shows every wine, 6 per page", async () => {
    const { html } = await getPage("/sok");

    expect(countCards(html)).toBe(6);
    expect(html).toContain("Sida 1 av 7");
  });

  it("a search with no hits shows Inga viner matchar and a link to /viner", async () => {
    const { html } = await getPage("/sok?q=test-finns-inte");

    // React writes " as &quot; in text
    expect(html).toContain("Inga viner matchar &quot;test-finns-inte&quot;");
    expect(html).toMatch(/href="\/viner"[^>]*>Se alla viner/);
  });

  it("a search term over 100 characters shows Sökordet är för långt", async () => {
    const { html } = await getPage(`/sok?q=${"a".repeat(101)}`);

    expect(html).toContain("Sökordet är för långt");
  });

  it("error case: page=99 and page=abc show Sidan finns inte and Till första sidan", async () => {
    for (const page of ["99", "abc"]) {
      const { html } = await getPage(`/sok?q=grill&page=${page}`);

      expect(html).toContain("Sidan finns inte");
      expect(html).toMatch(/href="\/sok\?q=grill"[^>]*>Till första sidan/);
    }
  });
});
