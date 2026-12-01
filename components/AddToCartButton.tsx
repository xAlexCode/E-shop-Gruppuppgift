"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

type Wine = { id: number };

export default function AddToCartButton({
  wine,
  quantity = 1,
  onProductPage = false,
}: {
  wine: Wine;
  quantity?: number;
  onProductPage?: boolean;
}) {
  const { items, add } = useCart();
  const style = onProductPage ? "flex-1 bg-wine text-cream" : "border border-line";

  return (
    <button
      type="button"
      disabled={items === null}
      onClick={() => add(wine.id, quantity)}
      className={`cursor-pointer px-3 py-2 text-sm disabled:cursor-not-allowed ${style}`}
    >
      Lägg i varukorg
    </button>
  );
}

export function ProductPurchase({ wine }: { wine: Wine }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="mt-4 flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm">
        Antal flaskor
        <select
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          className="border border-line bg-cream px-3 py-2"
        >
          {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>{count}</option>
          ))}
        </select>
      </label>
      <AddToCartButton wine={wine} quantity={quantity} onProductPage />
    </div>
  );
}
