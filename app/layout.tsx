import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Instrument_Serif, Unica_One } from "next/font/google";
import { Suspense } from "react";
import AgeGate from "@/components/AgeGate";
import CartProvider from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

// Body text, with only the weights the site uses (font-normal, font-medium, font-semibold)
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

// The logo and the short page headings (H1)
const unicaOne = Unica_One({
  variable: "--font-unica-one",
  weight: "400",
  subsets: ["latin"],
});

// Product names, quotes and the other headings
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

// A page that sets its own title gets "<title> | Korka Upp"
export const metadata: Metadata = {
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
      className={`${atkinson.variable} ${unicaOne.variable} ${instrumentSerif.variable} h-full antialiased`}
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
