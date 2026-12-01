import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { cookies } from "next/headers";
import { Suspense, type ReactNode } from "react";
import AgeQuestion from "@/components/AgeQuestion";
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
        <Suspense fallback={null}>
          <ShopLayout>{children}</ShopLayout>
        </Suspense>
      </body>
    </html>
  );
}

async function ShopLayout({ children }: { children: ReactNode }) {
  const ageConfirmed = (await cookies()).get("age_ok")?.value === "1";

  return (
    <>
      <div className="flex min-h-screen flex-col" inert={!ageConfirmed}>
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </div>
      {!ageConfirmed && <AgeQuestion />}
    </>
  );
}
