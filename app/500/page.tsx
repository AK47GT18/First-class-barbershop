import type { Metadata } from "next";
import { CrushedErrorScreen } from "@/components/CrushedErrorScreen";

export const metadata: Metadata = {
  title: "500 — Internal Server Error",
};

export default function ServerErrorPage() {
  return <CrushedErrorScreen code="500" />;
}
