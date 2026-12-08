// Owner: Products. Text for prices and stock, used by the pages and the email.

// A price in kronor with a space between the thousands: 2195 becomes "2 195 kr".
// Swedish formatting uses a no-break space there, so "2 195" never splits
// over two lines.
export function formatPrice(kronor: number): string {
  return `${kronor.toLocaleString("sv-SE")} kr`;
}

// "Bara 2 flaskor kvar" when 1–5 bottles are left. With 6 or more nothing is
// shown, and with 0 the pages show "Slutsåld" instead.
export function lowStockText(stock: number): string | null {
  if (stock < 1 || stock > 5) {
    return null;
  }
  return stock === 1 ? "Bara 1 flaska kvar" : `Bara ${stock} flaskor kvar`;
}
