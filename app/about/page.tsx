import type { Metadata } from "next";
import { BarberShowcase } from "@/components/BarberShowcase";
import { PageSubHero } from "@/components/PageSubHero";
import { Reveal } from "@/components/Reveal";
import { RollButton } from "@/components/RollButton";
import { MASTER_BARBERS, STUDIO_STATS } from "@/lib/barbershop-data";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "About TIMO FIRST CLASS Barber Shop in Blantyre Chirimba — experienced barbers, hygienic environment, spacious parking, and free WiFi.",
};

const PILLARS = [
  {
    number: "01",
    title: "Experienced & Friendly Barbers",
    description:
      "Our team of skilled barbers combines expertise with a welcoming vibe, making every visit a pleasure.",
  },
  {
    number: "02",
    title: "Prime Location & Spacious Parking",
    description:
      "Conveniently located in Blantyre Chirimba just 100m from the M1 road at Lunzu Stage, with a secure, spacious parking lot.",
  },
  {
    number: "03",
    title: "Hygienic & Classy Waiting Area",
    description:
      "We prioritize cleanliness at every station and offer a comfortable waiting lounge complete with free WiFi.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col bg-white text-[#111111]">
      <PageSubHero
        title="Quality grooming & exceptional experiences."
        meta="Blantyre Chirimba · 100m from M1 Road · Mon–Sun 7AM–8PM"
        subtitle="At TIMO FIRST CLASS Barber Shop, we're more than just a place to get a haircut—we're a destination for precision, hygiene, and affordable quality."
        image="/images/timo/shop-exterior-wide.webp"
        imageAlt="TIMO FIRST CLASS Executive Barber Shop exterior in Blantyre"
        action={
          <RollButton href="/packages" variant="glass" size="md">
            Explore Pricing
          </RollButton>
        }
      />

      {/* Full-Bleed Stats Section */}
      <section className="w-full border-y border-[#ececec] bg-[#f7f7f7]">
        <Reveal>
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-2 gap-6 px-5 py-10 md:grid-cols-4 md:px-8 md:py-14">
            {STUDIO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col gap-1.5 border-[#e2e2e2] md:border-r md:pr-6 md:last:border-r-0"
              >
                <span className="font-mono text-3xl font-semibold tracking-tight text-[#111111] md:text-5xl">
                  {stat.value}
                </span>
                <span className="text-xs font-medium tracking-wider text-[#6e6e6e] uppercase">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto w-full max-w-[1400px] px-5 py-14 md:px-8 md:py-20">
        <Reveal className="rounded-3xl bg-[#f7f7f7] p-8 md:p-14">
          <div className="mx-auto max-w-4xl space-y-6">
            <blockquote className="type-statement text-[#111111]">
              “Our mission is to provide top-tier grooming at affordable prices,{" "}
              <span className="text-[#737373]">
                ensuring every client leaves looking and feeling their best
              </span>{" "}
              every single visit.”
            </blockquote>
            <div className="pt-2">
              <p className="text-base font-semibold text-[#111111]">
                Timo Banda
              </p>
              <p className="text-sm text-[#6e6e6e]">
                Founder · TIMO FIRST CLASS Barber Shop
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto w-full max-w-[1400px] px-5 py-14 md:px-8 md:py-20">
        <Reveal className="mb-10 space-y-3">
          <h2 className="type-h2 text-[#111111]">
            Three pillars{" "}
            <span className="text-[#737373]">of our studio.</span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.number} delay={0.08 * i}>
              <div className="mono-card group flex h-full flex-col justify-between gap-10 rounded-3xl border border-[#e5e5e5] bg-white p-8 transition-all duration-300 hover:border-[#111111] hover:bg-[#fafafa]">
                <div className="flex items-center justify-between border-b border-[#ececec] pb-5">
                  <span className="font-mono text-2xl font-semibold tracking-tight text-[#111111]">
                    {pillar.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#e5e5e5] transition-colors duration-300 group-hover:bg-[#e58e1a]"
                  />
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold tracking-tight text-[#111111]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6e6e6e]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1400px] px-5 py-14 md:px-8 md:py-20">
        <Reveal>
          <BarberShowcase barbers={MASTER_BARBERS} />
        </Reveal>
      </section>
    </div>
  );
}
