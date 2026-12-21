"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./Footer";

export function ConditionalFooter() {
  const pathname = usePathname();
  if (pathname === "/signup" || pathname.startsWith("/admin")) return null;
  return <Footer />;
}
