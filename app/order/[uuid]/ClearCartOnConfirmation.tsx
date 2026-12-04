"use client";

import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

export default function ClearCartOnConfirmation() {
  const { items, clear } = useCart();

  useEffect(() => {
    if (items?.length) clear();
  }, [items, clear]);

  return null;
}
