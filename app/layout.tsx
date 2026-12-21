import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ConditionalHeader } from "@/components/ConditionalHeader";
import { ConditionalFooter } from "@/components/ConditionalFooter";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { SessionMemory } from "@/components/SessionMemory";
import { CookieConsent } from "@/components/CookieConsent";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TIMO FIRST CLASS Barber Shop — Blantyre, Malawi",
    template: "%s | TIMO FIRST CLASS",
  },
  description:
    "Make a statement with your cut. VIP Cuts, Basic Cuts, Cut & Wash, Kids Cuts, Facial Treatments, and Hair Conditioning in Chirimba, Blantyre.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} h-full`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-white text-[#111111]"
      >
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#111111] focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <ConditionalHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <ConditionalFooter />
        <ScrollToTopButton />
        <SessionMemory />
        <CookieConsent />
      </body>
    </html>
  );
}
