import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
// Only reads the shop's own wines, so no rows are created or removed.
const BASE_URL = "http://localhost:3000";

async function getWinesPage() {
  const response = await fetch(`${BASE_URL}/viner`);
  const html = await response.text();
  return { response, html };
}

describe("P1: see all wines", () => {
  it("/viner responds 200 and shows a known wine with its producer", async () => {
    const { response, html } = await getWinesPage();

    expect(response.status).toBe(200);
    expect(html).toContain("Chianti Classico");
    expect(html).toContain("Villa Antinori");
  });

  it("a card links to the wine's own page", async () => {
    const { html } = await getWinesPage();

    expect(html).toContain('href="/viner/chianti-classico-2022"');
  });

  // /viner shows 12 wines per page, so the three wines are all on page 1
  it("the wines are sorted by name A–Ö", async () => {
    const { html } = await getWinesPage();

    const barolo = html.indexOf("Barolo");
    const chianti = html.indexOf("Chianti Classico");
    const clasico = html.indexOf("Clásico Brut");

    expect(barolo).toBeGreaterThan(-1);
    expect(barolo).toBeLessThan(chianti);
    expect(chianti).toBeLessThan(clasico);
  });

  it("a wine without a vintage shows Utan årgång", async () => {
    const { html } = await getWinesPage();

    expect(html).toContain("Utan årgång");
  });
});

describe("D2: our own bottle images", () => {
  it("a red wine's card shows the red bottle, with the name and type as alt text", async () => {
    const { html } = await getWinesPage();

    // next/image writes the file's path into its own URL, with / as %2F
    expect(html).toContain("%2Fbottles%2Frott.webp");
    expect(html).toContain('alt="Chianti Classico, Rött"');
  });
});

describe("Accent by wine type", () => {
  it("/viner?typ=vitt sets the white wines' accent colour", async () => {
    const response = await fetch(`${BASE_URL}/viner?typ=vitt`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("--color-accent:#6b5a12");
  });

  it("on /viner without a type, each card has its own wine's accent colour", async () => {
    const { html } = await getWinesPage();

    // A red wine's card and a white wine's card
    expect(html).toContain("--color-accent:#6a1f35");
    expect(html).toContain("--color-accent:#6b5a12");
  });

  it("on /sok, a white wine's card has the white wines' accent colour", async () => {
    const response = await fetch(`${BASE_URL}/sok?q=chablis`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Chablis");
    expect(html).toContain("--color-accent:#6b5a12");
  });
});
