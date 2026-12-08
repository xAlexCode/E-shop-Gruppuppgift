import { describe, expect, it } from "vitest";

// Requires `npm run dev` to be running.
// Only reads the shop's own wines, so no rows are created or removed:
// Dom Pérignon has stock 0 and Tignanello stock 2 in the test data.
// /viner shows 12 wines per page, so each card is fetched through a filter
// that puts it on page 1: the sparkling wines, and the Italian red wines.
// That clicking the disabled button doesn't change the cart is checked by hand:
// the cart lives in the browser's localStorage, and these tests run no JavaScript.
const BASE_URL = "http://localhost:3000";
const SOLD_OUT = "dom-perignon-2013";
const IN_STOCK = "tignanello-2021";

async function getHtml(path: string) {
  const response = await fetch(`${BASE_URL}${path}`, { headers: { Cookie: "age_ok=1" } });
  return response.text();
}

// The <article> of the card that links to the wine
function cardFor(html: string, slug: string) {
  const card = html.split("<article").find((part) => part.includes(`href="/viner/${slug}"`));
  return card?.split("</article>")[0] ?? "";
}

// Before the cart has loaded, every button is disabled in the server's HTML,
// so these checks show the text and the button; the state after loading is checked by hand.
const disabledButton = /<button[^>]*disabled=""[^>]*>Lägg i varukorg<\/button>/;

describe("P8: sold out on cards and the product page", () => {
  it("the wine with stock 0 shows Slutsåld on its card and its page, with the button disabled", async () => {
    const card = cardFor(await getHtml("/viner?typ=mousserande"), SOLD_OUT);
    expect(card).toContain("Slutsåld");
    expect(card).toMatch(disabledButton);

    const page = await getHtml(`/viner/${SOLD_OUT}`);
    expect(page).toContain("Slutsåld");
    expect(page).toMatch(disabledButton);
  });

  it("a wine with stock shows Lägg i varukorg and not Slutsåld", async () => {
    const card = cardFor(await getHtml("/viner?typ=rott&land=italien"), IN_STOCK);
    expect(card).toContain("Lägg i varukorg");
    expect(card).not.toContain("Slutsåld");

    const page = await getHtml(`/viner/${IN_STOCK}`);
    expect(page).toContain("Lägg i varukorg");
    expect(page).not.toContain("Slutsåld");
  });

  it("the quantity field for the wine with stock 2 goes no higher than 2", async () => {
    const page = await getHtml(`/viner/${IN_STOCK}`);
    const selector = page.match(/<select[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? "";
    const options = [...selector.matchAll(/<option value="(\d+)"/g)].map((match) => Number(match[1]));

    expect(options).toEqual([1, 2]);
  });
});
