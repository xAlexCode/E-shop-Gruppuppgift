"use client";

import { useCart } from "./CartProvider";

export default function CartCount() {
  const { items } = useCart();
  const count = items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <span
      className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs text-white"
      role="status"
    >
      <span className="sr-only">Antal flaskor i varukorgen: </span>
      {count}
    </span>
  );
}
