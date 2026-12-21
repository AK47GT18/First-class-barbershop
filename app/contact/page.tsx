import type { Metadata } from "next";
import Image from "next/image";
import { ContactForm } from "@/components/ContactForm";
import { PageSubHero } from "@/components/PageSubHero";
import { Reveal } from "@/components/Reveal";
import { RollButton } from "@/components/RollButton";
import { SITE_INFO } from "@/lib/barbershop-data";

export const metadata: Metadata = {
  title: "Get in Touch",
  description:
    "Visit TIMO FIRST CLASS Barber Shop in Chirimba along M1 Road, Lunzu Stage, Blantyre, or call +265 997 029 155.",
};

export default function ContactPage() {
  return (
    <div className="flex flex-col">
      <PageSubHero
        title="Get in Touch"
        meta={`${SITE_INFO.address}, ${SITE_INFO.city} · Mon–Sun 7AM–8PM`}
        subtitle="We’re here to answer your questions and assist with your grooming needs."
        image="/images/timo/shop-front.webp"
        imageAlt="TIMO FIRST CLASS Executive Barber Shop entrance in Blantyre"
      />

      <div className="mx-auto w-full max-w-[1400px] px-4 pt-10 pb-16 md:px-8 md:pt-12 md:pb-24">

      {/* Main 2-Column Form + Tall Photo Card */}
      <div className="appear-rise grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <div className="mono-card relative min-h-[380px] overflow-hidden rounded-3xl bg-[#111111] lg:col-span-5">
          <Image
            src="/images/timo/tool-cape-fade.webp"
            alt="Low taper fade at TIMO FIRST CLASS"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 520px"
            className="mono-card-photo object-cover object-[50%_28%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40"
          />
        </div>
      </div>

      {/* 3-Column Centered Icon Strip (1-to-1 with screenshot) */}
      <Reveal className="mt-16 grid grid-cols-1 gap-10 pb-16 text-center sm:grid-cols-3">
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f3f3] text-[#111111]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </span>
          <h2 className="text-sm font-semibold text-[#111111]">
            Call &amp; Concierge
          </h2>
          <p className="text-xs leading-relaxed text-[#6e6e6e]">
            {SITE_INFO.phone}
            <br />
            {SITE_INFO.address}
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f3f3] text-[#111111]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
          <h2 className="text-sm font-semibold text-[#111111]">
            Working Hours
          </h2>
          <p className="text-xs leading-relaxed text-[#6e6e6e]">
            Mon – Sun: 7AM – 8PM
            <br />
            Free WiFi &amp; Spacious Parking
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f3f3f3] text-[#111111]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </span>
          <h2 className="text-sm font-semibold text-[#111111]">Write to Us</h2>
          <p className="text-xs leading-relaxed text-[#6e6e6e]">
            {SITE_INFO.email}
            <br />
            {SITE_INFO.city}
          </p>
        </div>
      </Reveal>
      </div>

      {/* Pre-Footer CTA (Full-bleed section) */}
      <section className="w-full bg-[#f7f7f7]">
        <Reveal>
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-4 py-14 md:grid-cols-12 md:items-center md:px-8 md:py-20">
            <div className="flex flex-col justify-between gap-6 md:col-span-6">
              <div className="space-y-4">
                <h2 className="type-h2 text-[#111111]">
                  Reserve your{" "}
                  <span className="text-[#737373]">
                    next signature grooming ritual
                  </span>
                </h2>
                <p className="max-w-sm text-sm leading-relaxed text-[#6e6e6e]">
                  Book your chair in minutes and earn loyalty points on every
                  visit at Chirimba along M1 Road.
                </p>
              </div>
              <div>
                <RollButton href="/signup" variant="primary" size="md">
                  Sign Up Now
                </RollButton>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 md:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/timo/curly-temple-design.webp"
                  alt="Curly textured crop with design at TIMO FIRST CLASS"
                  fill
                  sizes="(max-width: 768px) 45vw, 320px"
                  className="object-cover object-[50%_28%]"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/timo/classic-buzz-taper.webp"
                  alt="Classic buzz taper at TIMO FIRST CLASS"
                  fill
                  sizes="(max-width: 768px) 45vw, 320px"
                  className="object-cover object-[50%_28%]"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
