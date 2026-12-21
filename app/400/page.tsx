import type { Metadata } from "next";
import { CrushedErrorScreen } from "@/components/CrushedErrorScreen";

export const metadata: Metadata = {
  title: "400 — Bad Request",
};

export default function BadRequestPage() {
  return <CrushedErrorScreen code="400" />;
}
