import type { Metadata } from "next";
import { BarberPortal } from "@/components/BarberPortal";

export const metadata: Metadata = {
  title: "Barber & Staff Portal — QR Check-In & Commission",
  description:
    "Scan customer QR cards, record counter services, register walk-ins, and track your own 5% referral commission.",
};

export default function BarberPortalPage() {
  return <BarberPortal />;
}
