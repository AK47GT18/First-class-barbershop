import type { Metadata } from "next";
import { CrushedErrorScreen } from "@/components/CrushedErrorScreen";

export const metadata: Metadata = {
  title: "Maintenance — TIMO FIRST CLASS",
};

export default function MaintenancePage() {
  return <CrushedErrorScreen code="maintenance" />;
}
