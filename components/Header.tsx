"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE_INFO } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/packages", label: "Packages" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const menuOpen = openPath === pathname;
  const setMenuOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenPath((prev) => {
      const current = prev === pathname;
      const target = typeof next === "function" ? next(current) : next;
      return target ? pathname : null;
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isLightSurface = scrolled || menuOpen;

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 w-full transition-colors duration-300 ${
        menuOpen
          ? "bg-white"
          : scrolled
            ? "border-b border-[#ececec] bg-white/92 backdrop-blur-xl"
            : "bg-gradient-to-b from-black/55 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-4 py-3.5 md:px-8 md:py-4">
        {/* Left: Brand mark */}
        <div className="flex flex-1 items-center">
          <Link
            href="/"
            aria-label="TIMO FIRST CLASS — home"
            className={`group flex items-center gap-2.5 transition-colors duration-300 ${
              isLightSurface ? "text-[#111111]" : "text-white"
            }`}
          >
            <Image
              src={SITE_INFO.logo}
              alt="TIMO FIRST CLASS Logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
              TIMO FIRST CLASS
            </span>
          </Link>
        </div>

        {/* Center: Desktop Nav (larger & centered) */}
        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-8 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-active={active}
                className={`nav-link relative flex flex-col gap-0.5 py-1 text-base font-medium transition-colors ${
                  isLightSurface
                    ? "text-[#525252] hover:text-[#111111] data-[active=true]:text-[#111111]"
                    : "text-white/85 hover:text-white data-[active=true]:text-white"
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`nav-link-line h-px ${
                    isLightSurface ? "bg-[#e58e1a]" : "bg-[#f59e0b]"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Log In link + Sign Up Button + Mobile Burger */}
        <div className="flex flex-1 items-center justify-end gap-4">
          <Link
            href="/signup?mode=signin"
            className={`hidden text-sm font-medium transition-colors sm:block ${
              isLightSurface
                ? "text-[#525252] hover:text-[#e58e1a]"
                : "text-white/85 hover:text-[#f59e0b]"
            }`}
          >
            Log In
          </Link>

          <div className="hidden sm:block">
            <RollButton
              href="/signup"
              variant={isLightSurface ? "primary" : "glass"}
              size="sm"
            >
              Sign Up
            </RollButton>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`group relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              isLightSurface
                ? "border-[#e5e5e5] bg-[#f7f7f7] text-[#111111]"
                : "border-white/25 bg-white/10 text-white backdrop-blur-md"
            }`}
          >
            <span className="relative h-3.5 w-4.5">
              <span
                className={`absolute left-0 h-[1.5px] transition-all duration-300 ease-out ${
                  isLightSurface ? "bg-[#111111]" : "bg-white"
                } ${
                  menuOpen
                    ? "top-1/2 w-4.5 -translate-y-1/2 -rotate-45"
                    : "top-0 w-3 group-hover:w-4.5"
                }`}
              />
              <span
                className={`absolute top-1/2 left-0 h-[1.5px] w-4.5 -translate-y-1/2 transition-opacity duration-200 ${
                  isLightSurface ? "bg-[#111111]" : "bg-white"
                } ${menuOpen ? "opacity-0" : "opacity-100"}`}
              />
              <span
                className={`absolute right-0 h-[1.5px] transition-all duration-300 ease-out ${
                  isLightSurface ? "bg-[#111111]" : "bg-white"
                } ${
                  menuOpen
                    ? "top-1/2 w-4.5 -translate-y-1/2 rotate-45"
                    : "bottom-0 w-3 group-hover:w-4.5"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Full-Height Drawer (Left-Aligned) */}
      <div
        id="mobile-nav-drawer"
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out lg:hidden ${
          menuOpen
            ? "grid-rows-[1fr] opacity-100 border-b border-[#e5e5e5]"
            : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile"
            className="flex flex-col items-start gap-1.5 px-5 pt-3 pb-8"
          >
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-12 w-full items-center justify-start rounded-xl px-4 text-left text-lg font-medium transition-colors ${
                    active
                      ? "bg-[#f2f2f2] text-[#111111]"
                      : "text-[#6e6e6e] hover:bg-[#f7f7f7] hover:text-[#111111]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="flex w-full items-center gap-3 px-4 pt-4">
              <Link
                href="/signup?mode=signin"
                className="rounded-full border border-[#e5e5e5] px-5 py-2.5 text-sm font-medium text-[#111111]"
              >
                Log In
              </Link>
              <RollButton href="/signup" variant="primary" size="md">
                Sign Up
              </RollButton>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
