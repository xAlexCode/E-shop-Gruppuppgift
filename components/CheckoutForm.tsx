"use client";

import BottleImage from "./BottleImage";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/format";

type Product = {
  id: number;
  name: string;
  price: number;
  vintage: number | null;
  type: string;
};

const shipping = 59;
const inputClass = "field";

export default function CheckoutForm({ name, email }: { name: string; email: string }) {
  const { items } = useCart();

  if (items === null) return <p role="status">Hämtar varukorgen…</p>;
  if (items.length === 0) {
    return (
      <div>
        <p>Din varukorg är tom</p>
        <Link href="/viner" className="mt-3 inline-block underline">Fortsätt handla</Link>
      </div>
    );
  }

  const ids = items.map(({ productId }) => productId).join(",");
  return <CheckoutWithProducts key={ids} ids={ids} name={name} email={email} />;
}

function CheckoutWithProducts({ ids, name, email }: { ids: string; name: string; email: string }) {
  const { items } = useCart();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [productError, setProductError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch(`/api/products?ids=${ids}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (response.status === 400) {
          setProductError("Ett vin i varukorgen finns inte längre.");
        } else if (response.ok) {
          setProducts(await response.json());
        } else {
          setProductError("Det gick inte att hämta vinerna i varukorgen.");
        }
      } catch {
        if (!controller.signal.aborted) {
          setProductError("Det gick inte att hämta vinerna i varukorgen.");
        }
      }
    }

    void loadProducts();
    return () => controller.abort();
  }, [ids]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    const fields = new FormData(event.currentTarget);
    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          name: fields.get("name"),
          email: fields.get("email"),
          street: fields.get("street"),
          postalCode: fields.get("postalCode"),
          city: fields.get("city"),
          ageConfirmed: fields.has("ageConfirmed"),
        }),
      });

      if (response.status === 201) {
        const { url } = await response.json();
        window.location.assign(url);
        return;
      }

      if ([400, 409, 503].includes(response.status)) {
        const { error } = await response.json();
        setError(error);
      } else {
        setError("Det gick inte att lägga beställningen. Försök igen.");
      }
    } catch {
      setError("Det gick inte att lägga beställningen. Försök igen.");
    }

    submittingRef.current = false;
    setSubmitting(false);
  }

  if (productError) return <p role="alert">{productError}</p>;
  if (!items || !products) return <p role="status">Hämtar varukorgen…</p>;

  const rows = items.map(({ productId, quantity }) => {
    const product = products.find(({ id }) => id === productId)!;
    return { product, quantity, total: product.price * quantity };
  });
  const subtotal = rows.reduce((sum, row) => sum + row.total, 0);

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_18rem] lg:grid-cols-[1fr_22rem] lg:gap-12">
      <form noValidate onSubmit={submit} id="kassans-uppgifter" className="space-y-6">
        <fieldset className="space-y-4 border-t border-line pt-4">
          <legend className="font-display tracking-[0.02em] text-2xl">Dina uppgifter</legend>
          <label className="flex flex-col gap-2 text-sm">
            Namn
            <input name="name" autoComplete="name" defaultValue={name} required className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            E-post
            <input name="email" type="email" autoComplete="email" defaultValue={email} required className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Gatuadress
            <input name="street" autoComplete="street-address" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Postnummer
            <input name="postalCode" autoComplete="postal-code" inputMode="numeric" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            Ort
            <input name="city" autoComplete="address-level2" required className={inputClass} />
          </label>
        </fieldset>

        <section className="border-t border-line pt-4">
          <h2 className="font-display tracking-[0.02em] text-2xl">Leverans</h2>
          <p className="mt-2 text-sm">Hemleverans, 59 kr</p>
        </section>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="ageConfirmed" />
          Jag är minst 20 år.
        </label>
        {error && <p role="alert" className="text-sm text-wine">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full disabled:opacity-60"
        >
          {submitting ? "Öppnar betalning…" : "Gå till betalning"}
        </button>
      </form>

      <aside className="self-start rounded-md bg-sand p-6">
        <h2 className="font-display tracking-[0.02em] text-2xl">Din beställning</h2>
        <ul className="mt-4 divide-y divide-line">
          {rows.map(({ product, quantity, total }) => (
            <li key={product.id} className="flex items-start gap-3 py-3">
              {/* Our own bottle illustration for the wine's type, as in the cart */}
              <div className="relative aspect-[4/5] h-20 shrink-0">
                <BottleImage name={product.name} type={product.type} sizes="64px" showName={false} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-xl">{product.name}</p>
                <p className="text-sm text-muted">{product.vintage ?? "Utan årgång"} · {formatPrice(product.price)}/st</p>
                <p className="text-sm">{quantity} st</p>
              </div>
              <p className="shrink-0 text-sm font-semibold">{formatPrice(total)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-3 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Delsumma</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Frakt</dt><dd>{formatPrice(shipping)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Totalt</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
