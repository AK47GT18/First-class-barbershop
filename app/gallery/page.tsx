import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageSubHero } from "@/components/PageSubHero";
import { RollButton } from "@/components/RollButton";
import { GALLERY_ITEMS } from "@/lib/barbershop-data";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Lookbook of VIP Cuts, Basic Cuts, Cut and Wash, Facial Treatments, and the TIMO FIRST CLASS Barber Shop studio in Blantyre.",
};

export default function GalleryPage() {
  return (
    <div className="flex flex-col bg-white text-[#111111]">
      <PageSubHero
        title="Make a statement with your cut."
        meta="TIMO FIRST CLASS Lookbook · Cuts, Treatments & Studio"
        subtitle="Select any frame to inspect our cuts, facials, and studio spaces in full resolution."
        image="/images/timo/vip-twist.webp"
        imageAlt="Twist top and skin fade at TIMO FIRST CLASS Barber Shop"
        action={
          <RollButton href="/signup" variant="glass" size="md">
            Book Now
          </RollButton>
        }
      />

      <div className="mx-auto w-full max-w-[1400px] px-5 pt-12 pb-20 md:px-8 md:pb-24">
        <GalleryGrid items={GALLERY_ITEMS} />
      </div>
    </div>
  );
}
