import type { Metadata } from "next";
import { FaqAccordion } from "@/components/FaqAccordion";
import { PackagesCatalog } from "@/components/PackagesCatalog";
import { PageSubHero } from "@/components/PageSubHero";
import { Reveal } from "@/components/Reveal";
import { FAQ_ITEMS, SERVICE_PACKAGES } from "@/lib/barbershop-data";

export const metadata: Metadata = {
  title: "Our Services & Pricing",
  description:
    "Explore VIP Cuts, Basic Cuts, Cut and Wash, Kids Cuts, Facial Treatments, and Hair Conditioning in MWK at TIMO FIRST CLASS Barber Shop.",
};

export default function PackagesPage() {
  return (
    <div className="flex flex-col bg-white text-[#111111]">
      <PageSubHero
        title="Our Services & Pricing."
        meta="VIP Cut · Basic Cut · Cut & Wash · Kids Cut · Facial · Conditioning"
        subtitle="Premium grooming services at prices that won’t break the bank. Every MWK 1,000 earns 1 First Class loyalty point."
        image="/images/timo/beard-fade.webp"
        imageAlt="TIMO FIRST CLASS Barber Shop haircut and beard styling"
      />

      <section className="mx-auto w-full max-w-[1400px] px-5 pt-12 pb-14 md:px-8 md:pb-20">
        <PackagesCatalog packages={SERVICE_PACKAGES} />
      </section>

      <section className="mx-auto w-full max-w-[1400px] px-5 py-12 md:px-8 md:pb-24">
        <Reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <h2 className="type-h3 text-[#111111]">Common questions</h2>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
