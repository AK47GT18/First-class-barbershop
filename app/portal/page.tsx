import type { Metadata } from "next";
import { CustomerPortal } from "@/components/CustomerPortal";

export const metadata: Metadata = {
  title: "Customer Portal — Digital QR & Points",
  description:
    "View your TIMO FIRST CLASS digital QR card, loyalty points ledger, rewards, online bookings, 30-day cut history, and private visit feedback.",
};

export default function CustomerPortalPage() {
  return <CustomerPortal />;
}
