"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Footer } from "./Footer";

const CHROME_HIDDEN_ROUTES = [
  "/signup",
  "/400",
  "/403",
  "/404",
  "/500",
  "/maintenance",
];

export function ConditionalFooter() {
  const pathname = usePathname();
  const [hideChrome, setHideChrome] = useState(false);

  useEffect(() => {
    const sync = () => {
      setHideChrome(document.body.dataset.hideChrome === "true");
    };
    sync();
    window.addEventListener("timo:chrome-change", sync);
    return () => window.removeEventListener("timo:chrome-change", sync);
  }, [pathname]);

  if (
    hideChrome ||
    CHROME_HIDDEN_ROUTES.includes(pathname) ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/portal") ||
    pathname.startsWith("/barber")
  ) {
    return null;
  }
  return <Footer />;
}
