"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";

export function ConditionalHeader() {
  const pathname = usePathname();
  if (pathname === "/signup" || pathname.startsWith("/admin")) return null;
  return <Header />;
}
