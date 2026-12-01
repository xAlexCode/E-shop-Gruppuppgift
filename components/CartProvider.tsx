"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type CartItem = { productId: number; quantity: number };

type Cart = {
  items: CartItem[] | null;
  add: (productId: number, quantity: number) => void;
  changeQuantity: (productId: number, change: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

const CartContext = createContext<Cart | null>(null);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error("CartProvider is missing");
  }
  return cart;
}

export default function CartProvider({ children }: { children: ReactNode }) {
  // null means localStorage hasn't been read yet.
  const [items, setItems] = useState<CartItem[] | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("cart");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Read browser storage after hydration.
    setItems(saved ? JSON.parse(saved) : []);
  }, []);

  useEffect(() => {
    if (items !== null) {
      localStorage.setItem("cart", JSON.stringify(items));
    }
  }, [items]);

  function changeQuantity(productId: number, change: number) {
    setItems((current) => current?.map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.max(1, Math.min(12, item.quantity + change)) }
        : item,
    ) ?? null);
  }

  function add(productId: number, quantity: number) {
    setItems((current) => {
      if (current === null) return null;

      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        return current.map((item) => item === existing
          ? { ...item, quantity: Math.min(12, item.quantity + quantity) }
          : item,
        );
      }

      return [...current, { productId, quantity: Math.min(12, quantity) }];
    });
  }

  function remove(productId: number) {
    setItems((current) => current?.filter((item) => item.productId !== productId) ?? null);
  }

  function clear() {
    setItems([]);
  }

  return (
    <CartContext.Provider value={{ items, add, changeQuantity, remove, clear }}>
      {children}
    </CartContext.Provider>
  );
}
