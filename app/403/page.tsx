import type { Metadata } from "next";
import { CrushedErrorScreen } from "@/components/CrushedErrorScreen";

export const metadata: Metadata = {
  title: "403 — Access Restricted",
};

export default function ForbiddenPage() {
  return <CrushedErrorScreen code="403" />;
}
