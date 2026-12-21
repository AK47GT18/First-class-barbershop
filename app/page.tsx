import Image from "next/image";
import Link from "next/link";
import { BarberShowcase } from "@/components/BarberShowcase";
import { FaqAccordion } from "@/components/FaqAccordion";
import { LoyaltySection } from "@/components/LoyaltySection";
import { MarqueeStrip } from "@/components/MarqueeStrip";
import { Reveal } from "@/components/Reveal";
import { ArrowUpRightIcon, RollButton } from "@/components/RollButton";
import { StudioReelModal } from "@/components/StudioReelModal";
import { TestimonialsSlider } from "@/components/TestimonialsSlider";
import {
  FAQ_ITEMS,
  MASTER_BARBERS,
  SERVICE_PACKAGES,
  TESTIMONIALS,
} from "@/lib/barbershop-data";

export default function HomePage() {
  const featuredPackages = SERVICE_PACKAGES.filter((p) => p.featured).slice(0, 3);

  return (
    <div className="flex flex-col bg-white text-[#111111]">
      {/* 1. HERO SECTION (Full-bleed 100vh under fixed top nav) */}
      <section className="w-full">
        <div className="relative isolate flex h-[100svh] min-h-[620px] w-full flex-col justify-end overflow-hidden bg-[#111111]">
          <div className="hero-photo-zoom absolute inset-0 z-0">
            <Image
              src="/images/timo/hero-bg.webp"
              alt="TIMO FIRST CLASS Barber Shop interior in Blantyre"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-gradient-to-b from-black/35 via-black/25 to-black/85"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-5 pt-28 pb-10 md:px-8 md:pb-14">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div
                className="appear-rise max-w-2xl"
                style={{ "--appear-delay": "0.08s" } as React.CSSProperties}
              >
                <h1 className="type-hero text-white">
                  Make A Statement
                  <br />
                  With Your Cut.
                </h1>
              </div>

              <div
                className="appear-rise max-w-sm"
                style={{ "--appear-delay": "0.18s" } as React.CSSProperties}
              >
                <p className="text-sm leading-relaxed text-white/90 md:text-base">
                  Experience the difference in grooming services—make a
                  statement with your cut at TIMO FIRST CLASS, Blantyre.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
              <div
                className="appear-rise flex items-center gap-4"
                style={{ "--appear-delay": "0.26s" } as React.CSSProperties}
              >
                <p className="text-xs font-semibold leading-tight text-white">
                  Open Mon – Sun · 7AM – 8PM · Chirimba, Blantyre
                </p>
              </div>
              <div
                className="appear-rise flex flex-wrap items-center gap-3"
                style={{ "--appear-delay": "0.32s" } as React.CSSProperties}
              >
                <RollButton href="/signup" variant="glass" size="md">
                  Reserve a Chair
                </RollButton>
                <a
                  href="#craft"
                  aria-label="Scroll to explore"
                  className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm text-white backdrop-blur-md transition-transform duration-300 hover:translate-y-0.5 md:inline-flex"
                >
                  ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pausable Service & Rate Ticker */}
      <MarqueeStrip />

      {/* 2. EXPLORE / THE CRAFT (1-to-1 with Screenshot 2) */}
      <section
        id="craft"
        className="mx-auto flex w-full max-w-[1400px] flex-col gap-10 px-5 py-16 md:px-8 md:py-24 lg:flex-row lg:items-center"
      >
        <Reveal className="flex flex-col items-start gap-5 lg:flex-1">
          <h2 className="type-h3 max-w-md text-[#111111]">
            Discover tailored cuts and straight razor rituals{" "}
            <span className="text-[#737373]">
              built around your natural structure.
            </span>
          </h2>
          <div className="pt-2">
            <RollButton href="/signup" variant="primary" size="md">
              Book your chair
            </RollButton>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex-[1.35]">
          {/* Left tall photo card with bottom-left text & white circle arrow */}
          <Reveal delay={0.08}>
            <Link
              href="/gallery"
              className="mono-card relative flex aspect-square flex-col justify-end overflow-hidden rounded-3xl bg-[#111111] p-6"
            >
              <Image
                src="/images/timo/blonde-design-fade.webp"
                alt="Blonde curly crop with curved fade design at TIMO FIRST CLASS"
                fill
                sizes="(max-width: 768px) 100vw, 380px"
                className="mono-card-photo object-cover object-[50%_28%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <div className="relative z-10 flex items-end justify-between gap-4">
                <p className="max-w-[180px] text-sm font-medium leading-snug text-white">
                  See real moments from our chairs.
                </p>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#111111]">
                  <ArrowUpRightIcon />
                </span>
              </div>
            </Link>
          </Reveal>

          {/* Right landscape photo + clean caption below */}
          <Reveal delay={0.16} className="flex flex-col gap-3">
            <Link
              href="/packages"
              className="mono-card relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-[#f5f5f5]"
            >
              <Image
                src="/images/timo/shop-exterior-wide.webp"
                alt="TIMO FIRST CLASS Executive Barber Shop exterior in Chirimba, Blantyre"
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="mono-card-photo object-cover object-center"
              />
            </Link>
            <p className="px-1 text-sm leading-relaxed text-[#6e6e6e]">
              Every session prioritizes hygiene, precision, and a welcoming
              vibe—just 100m from the M1 road.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. PACKAGES & PRICING PREVIEW */}
      <section className="mx-auto flex w-full max-w-[1400px] flex-col gap-10 px-5 py-14 md:px-8 md:py-20">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-4">
            <h2 className="type-h2 max-w-lg text-[#111111]">
              Find your perfect{" "}
              <span className="text-[#737373]">grooming experience</span>
            </h2>
          </div>
          <RollButton href="/packages" variant="primary" size="md">
            See All Packages
          </RollButton>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {featuredPackages.map((pkg, idx) => (
            <Reveal key={pkg.id} delay={0.08 * idx}>
              <Link
                href={`/packages#${pkg.slug}`}
                className="mono-card group flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-[#f7f7f7] transition-colors hover:bg-[#f0f0f0]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={pkg.image}
                    alt={pkg.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 440px"
                    className="mono-card-photo object-cover object-[50%_28%]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-lg font-semibold text-[#111111]">
                        {pkg.title}
                      </h3>
                      <span className="font-mono text-base font-semibold text-[#111111]">
                        {pkg.price}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#6e6e6e]">
                      {pkg.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#e5e5e5] pt-4 text-xs font-medium text-[#525252]">
                    <span>{pkg.includes[0]}</span>
                    <ArrowUpRightIcon className="h-4 w-4 text-[#111111]" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4. EDITORIAL STATEMENT & MONOCHROME STRIP */}
      <section className="mx-auto flex w-full max-w-[1400px] flex-col gap-12 px-5 py-14 md:px-8 md:py-20">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-16">
          <p className="type-statement max-w-4xl text-[#111111]">
            We treat grooming like monochrome photography—stripping away
            distraction until only{" "}
            <span className="text-[#737373]">
              proportion, texture, and shadow
            </span>{" "}
            remain.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              src: "/images/timo/striped-high-fade.webp",
              title: "Experienced & Friendly Barbers",
              caption: "Skilled barbers combining expertise with a welcoming vibe.",
            },
            {
              src: "/images/timo/clean-beard-lineup.webp",
              title: "Hygienic Environment",
              caption: "Sanitized tools, clean stations, and safe comfort every visit.",
            },
            {
              src: "/images/timo/client-thumbs-up.webp",
              title: "Classy Lounge & Free WiFi",
              caption: "Relax in our waiting area with spacious, secure parking.",
            },
          ].map((item, i) => (
            <Reveal key={item.title} delay={0.08 * i}>
              <div className="mono-card overflow-hidden rounded-3xl bg-[#f7f7f7]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 440px"
                    className="mono-card-photo object-cover object-[50%_28%]"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#6e6e6e]">{item.caption}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. STUDIO REEL MODAL */}
      <section className="mx-auto w-full max-w-[1400px] px-5 py-6 md:px-8 md:py-10">
        <Reveal>
          <StudioReelModal />
        </Reveal>
      </section>

      {/* 5B. INTERACTIVE LOYALTY & QR REWARDS */}
      <section className="mx-auto w-full max-w-[1400px] px-5 py-10 md:px-8 md:py-16">
        <Reveal>
          <LoyaltySection />
        </Reveal>
      </section>

      {/* 6. MASTER BARBERS */}
      <section className="mx-auto w-full max-w-[1400px] px-5 py-14 md:px-8 md:py-20">
        <Reveal>
          <BarberShowcase barbers={MASTER_BARBERS} />
        </Reveal>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="mx-auto flex w-full max-w-[1400px] flex-col gap-10 px-5 py-14 md:px-8 md:py-20">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-4">
            <h2 className="type-h2 text-[#111111]">
              Trusted by{" "}
              <span className="text-[#737373]">regulars across the city.</span>
            </h2>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-[#f7f7f7] px-5 py-3.5">
            <span className="font-mono text-2xl font-semibold text-[#111111]">
              4.98
            </span>
            <div className="text-xs leading-snug text-[#6e6e6e]">
              <span className="block font-medium text-[#e58e1a]">★★★★★</span>
              420+ verified chairs
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <TestimonialsSlider testimonials={TESTIMONIALS} />
        </Reveal>
      </section>

      {/* 8. FAQ */}
      <section className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-12">
        <Reveal className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="space-y-4">
            <h2 className="type-h2 text-[#111111]">
              Everything before{" "}
              <span className="text-[#737373]">your sit.</span>
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-[#6e6e6e]">
              Clear booking policies, complimentary refreshments, and flexible
              membership terms.
            </p>
          </div>

          <div className="rounded-3xl bg-[#f7f7f7] p-6">
            <p className="text-base font-semibold text-[#111111]">
              Need a group or event grooming session?
            </p>
            <p className="mt-1 text-sm text-[#6e6e6e]">
              Message our Chirimba shop to coordinate priority chairs for your
              group.
            </p>
            <div className="mt-5">
              <RollButton href="/contact" variant="primary" size="sm">
                Contact Shop
              </RollButton>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7">
          <FaqAccordion items={FAQ_ITEMS} />
        </Reveal>
      </section>

      {/* 9. PRE-FOOTER CTA (Full-bleed section) */}
      <section className="w-full bg-[#f7f7f7]">
        <Reveal>
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-5 py-14 md:grid-cols-12 md:items-center md:px-8 md:py-20">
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
                  src="/images/timo/curly-part.webp"
                  alt="TIMO FIRST CLASS curly fade and part"
                  fill
                  sizes="(max-width: 768px) 45vw, 320px"
                  className="object-cover object-[50%_28%]"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src="/images/timo/kids-before-after.webp"
                  alt="TIMO FIRST CLASS kids transformation"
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
