import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard — First Class Barbershop",
  description:
    "Manage bookings, online checkout payments, QR loyalty points, barber commissions, services, stock, expenses, reports, and audit logs.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
