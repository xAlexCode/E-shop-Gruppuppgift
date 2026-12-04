import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
// Only reads the shop's own wines, so no rows are created or removed.
const BASE_URL = "http://localhost:3000";

async function getPage(query: string) {
  const response = await fetch(`${BASE_URL}/viner${query}`);
  const html = await response.text();
  return { response, html };
}

describe("P2: filter, sort and search the wines", () => {
  it("?typ=rott shows red wines, no white wines, and the heading Rött", async () => {
    const { response, html } = await getPage("?typ=rott");

    expect(response.status).toBe(200);
    expect(html).toContain("Chianti Classico");
    expect(html).not.toContain("Sancerre Les Baronnes");
    expect(html).toMatch(/<h1[^>]*>Rött<\/h1>/);
  });

  it("?land=frankrike&pris=150-250 shows only French wines for 150–250 kr", async () => {
    const { html } = await getPage("?land=frankrike&pris=150-250");

    expect(html).toContain("Bourgogne Pinot Noir"); // France, 229 kr
    expect(html).not.toContain("Chianti Classico"); // Italy
  });

  it("?druva=nebbiolo shows only wines with that grape", async () => {
    const { html } = await getPage("?druva=nebbiolo");

    expect(html).toContain("Barolo");
    expect(html).not.toContain("Chianti Classico");
  });

  it("sort=pris-asc and sort=pris-desc sort by price", async () => {
    const ascending = (await getPage("?sort=pris-asc")).html;
    expect(ascending.indexOf("Santa Cristina Rosso")).toBeLessThan(ascending.indexOf("Tignanello"));

    const descending = (await getPage("?sort=pris-desc")).html;
    expect(descending.indexOf("Tignanello")).toBeLessThan(descending.indexOf("Santa Cristina Rosso"));
  });

  // The free-text search moved to /sok in stage 2 (ticket 29)
  it("ignores ?q= and keeps the filters", async () => {
    const { html } = await getPage("?typ=rott&q=antinori");

    expect(html).toMatch(/<h1[^>]*>Rött<\/h1>/);
    expect(html).toContain("Chianti Classico"); // Antinori
    expect(html).toContain("Reserva Rioja"); // not Antinori, so ?q= did nothing
    expect(html).not.toContain("Sök: antinori");
  });

  it("shows the number of hits and the link Rensa to /viner", async () => {
    const { html } = await getPage("?druva=nebbiolo");

    expect(html).toMatch(/\d+ vin(er)?</);
    expect(html).toMatch(/href="\/viner"[^>]*>Rensa</);
  });

  it("the chip for land links to the same URL without land", async () => {
    const { html } = await getPage("?typ=rott&land=frankrike");

    // The <a> tag of the chip for Frankrike, whatever order its attributes are in
    const chip = html.match(/<a[^>]*Ta bort filtret Frankrike[^>]*>/)?.[0];
    expect(chip).toContain('href="/viner?typ=rott"');
  });

  it("filters with no hits show Inga viner matchar dina filter", async () => {
    const { html } = await getPage("?land=test-finns-inte");

    expect(html).toContain("Inga viner matchar dina filter");
  });
});
