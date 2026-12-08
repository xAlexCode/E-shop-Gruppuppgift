import { afterAll, describe, expect, it } from "vitest";
import sql from "../lib/db";
import { WINE_TYPES } from "../lib/wine-types";

// Requires `npm run dev` to be running.
// Only reads the shop's own wines, so no rows are created or removed.
const BASE_URL = "http://localhost:3000";

async function getHomePage() {
  const response = await fetch(`${BASE_URL}/`);
  const html = await response.text();
  return { response, html };
}

afterAll(async () => {
  await sql.end();
});

describe("P4: the home page", () => {
  it("responds 200 and has a search field that sends ?q= to /sok", async () => {
    const { response, html } = await getHomePage();

    expect(response.status).toBe(200);
    expect(html).toContain('action="/sok"');
    expect(html).toContain('placeholder="Hitta ditt nästa favoritvin"');
    expect(html).toContain('name="q"');
  });

  // D7: the selling points are one list in the hero, speech bubbles from lg.
  // Next also puts a copy of the page in a script, so only text that ends an <li> counts
  // (the text is in the bubble's <span> inside the <li>).
  it("has each selling point once, in a list item", async () => {
    const { response, html } = await getHomePage();

    expect(response.status).toBe(200);
    for (const point of ["Handplockat av vinälskare", "Små producenter, stora smaker"]) {
      expect(html.split(`${point}</span></li>`).length - 1).toBe(1);
    }
  });

  it("shows the seven types as links after the heading Vintyper", async () => {
    const { html } = await getHomePage();

    // The header and the footer link to some types too, so only the HTML
    // after the heading counts
    const start = html.indexOf("Vintyper");
    expect(start).toBeGreaterThan(-1);
    const afterHeading = html.slice(start);

    for (const type of WINE_TYPES) {
      expect(afterHeading).toContain(`href="/viner?typ=${type.value}"`);
    }
  });

  it("shows the four most recently added wines and Se alla viner", async () => {
    const newest = await sql<{ name: string }[]>`
      select name from products order by created_at desc limit 4
    `;
    const { html } = await getHomePage();

    expect(newest).toHaveLength(4);
    for (const wine of newest) {
      expect(html).toContain(wine.name);
    }
    expect(html).toContain("Se alla viner");
  });

  it("the two collection cards link to /viner and /sok", async () => {
    const { html } = await getHomePage();

    // React writes & as &amp; inside an attribute
    expect(html).toContain('href="/viner?typ=rott&amp;pris=100-150"');
    expect(html).toContain("Stora röda. Små priser.");
    expect(html).toContain('href="/sok?q=grill"');
    expect(html).toContain("Goda viner. Glödande kvällar.");
  });
});

describe("D1: the typography", () => {
  it("the logo Korka Upp is still a text link to /", async () => {
    const { html } = await getHomePage();

    // An <a> with href="/" whose text starts with "Korka Upp".
    // [^>]* allows other attributes, like class, in any order.
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Korka Upp/);
  });
});

describe("D5: two typefaces", () => {
  it("/ and a wine's page no longer use the class font-serif", async () => {
    const [wine] = await sql<{ slug: string }[]>`select slug from products limit 1`;

    for (const url of ["/", `/viner/${wine.slug}`]) {
      const response = await fetch(`${BASE_URL}${url}`);
      const html = await response.text();

      expect(response.status).toBe(200);
      expect(html).not.toContain("font-serif");
    }
  });
});

describe("D6: warm paper background", () => {
  it("the paper texture /paper-grain.webp responds 200 as a WebP image", async () => {
    const response = await fetch(`${BASE_URL}/paper-grain.webp`);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
  });

  it("GET /api/products returns each wine's type, so the cart can show its bottle", async () => {
    const [wine] = await sql<{ id: number; type: string }[]>`select id, type from products limit 1`;

    const response = await fetch(`${BASE_URL}/api/products?ids=${wine.id}`);
    const products = await response.json();

    expect(response.status).toBe(200);
    expect(products[0].type).toBe(wine.type);
  });
});

describe("D7: hero with an illustration", () => {
  it("/ shows the still life next to the H1 and the search form", async () => {
    const { response, html } = await getHomePage();

    expect(response.status).toBe(200);
    // next/image writes the src as /_next/image?url=%2Fhero-still-life.webp…,
    // so the file name is still in the HTML
    expect(html).toContain("hero-still-life.webp");
    // The H1 and the search form are still there
    expect(html).toMatch(/<h1[^>]*>Gott vin\./);
    expect(html).toContain('action="/sok"');
    expect(html).toContain('name="q"');
  });
});

describe("Fix: the sign-in headings in Unica One", () => {
  it("/logga-in and /registrera have their H1 in the page-title class", async () => {
    const pages = [
      { url: "/logga-in", heading: "Logga in på Korka Upp" },
      { url: "/registrera", heading: "Bli en del av Korka Upp" },
    ];

    for (const { url, heading } of pages) {
      const response = await fetch(`${BASE_URL}${url}`);
      const html = await response.text();

      expect(response.status).toBe(200);
      // An <h1> with page-title in its class list, and the heading as its text
      expect(html).toMatch(new RegExp(`<h1[^>]*class="[^"]*page-title[^"]*"[^>]*>${heading}</h1>`));
    }
  });
});
