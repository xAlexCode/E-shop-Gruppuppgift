"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

type Wine = { id: number };

export default function AddToCartButton({
  wine,
  quantity = 1,
  onProductPage = false,
  stock,
  className = "",
}: {
  wine: Wine;
  quantity?: number;
  onProductPage?: boolean;
  stock: number;
  // Extra classes from the page, after the button's own style. The cards use it
  // for less space at the sides and a full width when the price is above it.
  className?: string;
}) {
  const { items, add } = useCart();
  // A sold-out wine gets its own greyed-out look. The other buttons look as usual
  // even before the cart has loaded, so they don't flash grey on every page load.
  const style = stock === 0 ? "btn-sold-out" : onProductPage ? "btn-primary" : "btn-secondary";

  return (
    <button
      type="button"
      disabled={items === null || stock === 0}
      onClick={() => add(wine.id, quantity)}
      className={`${style} ${onProductPage ? "flex-1" : ""} ${className}`}
    >
      Lägg i varukorg
    </button>
  );
}

export function ProductPurchase({ wine, stock }: { wine: Wine; stock: number }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="mt-4 flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-sm">
        Antal flaskor
        <select
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          disabled={stock === 0}
          className="field"
        >
          {Array.from({ length: Math.max(1, Math.min(stock, 12)) }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>{count}</option>
          ))}
        </select>
      </label>
      <AddToCartButton wine={wine} quantity={quantity} onProductPage stock={stock} />
    </div>
  );
}
