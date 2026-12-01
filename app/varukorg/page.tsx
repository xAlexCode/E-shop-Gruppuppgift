import type { Metadata } from "next";
import CartContents from "@/components/CartContents";

export const metadata: Metadata = { title: "Din varukorg" };

export default function CartPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 font-serif text-5xl">Din varukorg</h1>
      <CartContents />
    </section>
  );
}
