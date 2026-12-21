import type { Metadata } from "next";
import { CustomerPortal } from "@/components/CustomerPortal";

export const metadata: Metadata = {
  title: "Customer Portal — Digital QR & Points",
  description:
    "View your TIMO FIRST CLASS digital QR card, loyalty points ledger, rewards, PayChangu bookings, and private visit feedback.",
};

export default function CustomerPortalPage() {
  return <CustomerPortal />;
}
