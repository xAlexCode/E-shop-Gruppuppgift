import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Unica_One } from "next/font/google";
import { Suspense } from "react";
import AgeGate from "@/components/AgeGate";
import CartProvider from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

// Body text, product names and long headings, with only the weights the site uses (font-normal, font-medium, font-semibold)
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  // Next.js can't make an adjusted fallback for Atkinson (the build warns about
  // it), so the fallback is given here. Without it, the browser shows its
  // default serif font while Atkinson loads or if it fails to load.
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

// The logo and the short headings
const unicaOne = Unica_One({
  variable: "--font-unica-one",
  weight: "400",
  subsets: ["latin"],
});

// A page that sets its own title gets "<title> | Korka Upp".
// metadataBase turns the share image (app/opengraph-image.png) into a full
// address, from SITE_URL: the shop's address on Vercel, http://localhost:3000 locally
// (|| like lib/stripe.ts, so an empty SITE_URL= in .env also falls back).
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: "Korka Upp",
    template: "%s | Korka Upp",
  },
  description: "Noggrant utvalda viner för stora och små ögonblick.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="sv"
      className={`${atkinson.variable} ${unicaOne.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <div className="flex min-h-screen flex-col">
          <CartProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </div>
        <Suspense fallback={null}>
          <AgeGate />
        </Suspense>
      </body>
    </html>
  );
}
