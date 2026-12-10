"use client";

import BottleImage from "./BottleImage";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { formatPrice, stockLeftText } from "@/lib/format";

type Product = {
  id: number;
  name: string;
  price: number;
  vintage: number | null;
  slug: string;
  type: string;
  stock: number;
};

const shipping = 59;

export default function CartContents() {
  const { items } = useCart();

  if (items === null) {
    return <p role="status">Hämtar varukorgen…</p>;
  }

  if (items.length === 0) {
    return (
      <div>
        <p>Din varukorg är tom</p>
        <Link href="/viner" className="mt-3 inline-block underline">Fortsätt handla</Link>
      </div>
    );
  }

  const ids = items.map((item) => item.productId).join(",");
  return <CartRows key={ids} ids={ids} />;
}

function CartRows({ ids }: { ids: string }) {
  const { items, changeQuantity, remove } = useCart();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch(`/api/products?ids=${ids}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (response.status === 400) {
          setError("Ett vin i varukorgen finns inte längre.");
        } else if (response.ok) {
          setProducts(await response.json());
        } else {
          setError("Det gick inte att hämta vinerna i varukorgen.");
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Det gick inte att hämta vinerna i varukorgen.");
        }
      }
    }

    void loadProducts();
    return () => controller.abort();
  }, [ids]);

  if (error) return <p role="alert">{error}</p>;
  if (!products || !items) return <p role="status">Hämtar varukorgen…</p>;

  const rows = items.map(({ productId, quantity }) => {
    const product = products.find((product) => product.id === productId)!;
    return { product, quantity, total: product.price * quantity };
  });
  const subtotal = rows.reduce((sum, row) => sum + row.total, 0);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_18rem] lg:gap-12">
      <ul className="divide-y divide-line border-y border-line">
        {rows.map(({ product, quantity, total }) => (
          <li key={product.id} className="flex items-start gap-4 py-4">
            {/* 4:5 like the bottle images, so no part of the bottle is cut off */}
            <Link href={`/viner/${product.slug}`} className="relative aspect-[4/5] h-24 shrink-0">
              <BottleImage name={product.name} type={product.type} sizes="80px" showName={false} />
            </Link>
            <div className="flex-1">
              <Link href={`/viner/${product.slug}`} className="font-semibold text-xl">{product.name}</Link>
              <p className="text-sm text-muted">{product.vintage ?? "Utan årgång"} · {formatPrice(product.price)}/st</p>
              {/* The stock has fallen below the quantity since the wine was added */}
              {quantity > product.stock && (
                <p className="text-sm text-wine">{stockLeftText(product.stock)}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <button
                  type="button"
                  aria-label={`Minska antal för ${product.name}`}
                  disabled={quantity === 1}
                  onClick={() => changeQuantity(product.id, -1)}
                  className="size-8 cursor-pointer rounded-md bg-white shadow-sm transition-colors enabled:hover:bg-line disabled:cursor-not-allowed disabled:text-muted"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  aria-label={`Öka antal för ${product.name}`}
                  disabled={quantity >= Math.min(product.stock, 12)}
                  onClick={() => changeQuantity(product.id, 1)}
                  className="size-8 cursor-pointer rounded-md bg-white shadow-sm transition-colors enabled:hover:bg-line disabled:cursor-not-allowed disabled:text-muted"
                >
                  +
                </button>
                <button
                  type="button"
                  aria-label={`Ta bort ${product.name}`}
                  onClick={() => remove(product.id)}
                  className="underline"
                >
                  Ta bort
                </button>
                {/* The row's total, at the far right of the same line */}
                <p className="ml-auto whitespace-nowrap font-medium">{formatPrice(total)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="self-start rounded-md bg-sand p-6">
        <h2 className="font-display tracking-[0.02em] text-2xl">Sammanfattning</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between"><dt>Delsumma</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Frakt</dt><dd>{formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 font-semibold">
            <dt>Totalt</dt><dd>{formatPrice(subtotal + shipping)}</dd>
          </div>
        </dl>
        <Link href="/kassa" className="btn-primary mt-5 w-full">
          Till kassan
        </Link>
        <Link href="/viner" className="mt-5 inline-block text-sm underline">Fortsätt handla</Link>
      </aside>
    </div>
  );
}
