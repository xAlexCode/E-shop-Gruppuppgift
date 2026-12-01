import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { Suspense } from "react";
import AgeGate from "@/components/AgeGate";
import CartProvider from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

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
      className={`${dmSans.variable} ${instrumentSerif.variable} h-full antialiased`}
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
