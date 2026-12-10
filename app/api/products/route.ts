import sql from "@/lib/db";

export async function GET(request: Request) {
  const values = new URL(request.url).searchParams.get("ids")?.split(",") ?? [];
  const ids = [...new Set(values.map(Number))];

  if (ids.length === 0 || values.some((value) => !/^\d+$/.test(value))
      || ids.some((id) => id < 1 || id > 2147483647)) {
    return Response.json({ error: "Ogiltigt produkt-id." }, { status: 400 });
  }

  const products = await sql`
    select id, name, price, vintage, image_url, slug, type, stock
    from products
    where id in ${sql(ids)}
  `;

  if (products.length !== ids.length) {
    return Response.json({ error: "Ett vin i varukorgen finns inte längre." }, { status: 400 });
  }

  return Response.json(products);
}
