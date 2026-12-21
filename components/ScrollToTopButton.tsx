"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function ScrollToTopButton() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [hideChrome, setHideChrome] = useState(false);

  useEffect(() => {
    const sync = () => {
      setHideChrome(document.body.dataset.hideChrome === "true");
    };
    sync();
    window.addEventListener("timo:chrome-change", sync);
    return () => window.removeEventListener("timo:chrome-change", sync);
  }, [pathname]);

  const isPublicSite =
    !hideChrome &&
    pathname !== "/signup" &&
    pathname !== "/400" &&
    pathname !== "/403" &&
    pathname !== "/404" &&
    pathname !== "/500" &&
    pathname !== "/maintenance" &&
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/portal") &&
    !pathname.startsWith("/barber");

  useEffect(() => {
    if (!isPublicSite) {
      return;
    }

    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPublicSite]);

  if (!isPublicSite) {
    return null;
  }

  const handleScrollTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Scroll back to top"
      className={`fixed right-5 bottom-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#111111] text-white shadow-lg ring-1 ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1f1f1f] hover:ring-[#e58e1a]/60 focus-visible:ring-2 focus-visible:ring-[#e58e1a] focus-visible:outline-none md:right-7 md:bottom-7 ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
