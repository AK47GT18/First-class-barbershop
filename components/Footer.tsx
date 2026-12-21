import Image from "next/image";
import Link from "next/link";
import { SITE_INFO } from "@/lib/barbershop-data";
import { OpenCookieSettingsButton } from "./OpenCookieSettingsButton";

const FOOTER_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/packages", label: "Packages & Pricing" },
  { href: "/gallery", label: "Gallery" },
];

const FOOTER_STUDIO = [
  { href: "/signup", label: "Sign Up & Membership" },
  { href: "/portal", label: "Customer QR Portal" },
  { href: "/barber", label: "Barber & Staff Portal" },
  { href: "/admin", label: "Admin Dashboard" },
  { href: "/contact", label: "Contact Us" },
  { href: `mailto:${SITE_INFO.email}`, label: SITE_INFO.email, external: true },
];

export function Footer() {
  return (
    <footer className="relative isolate w-full overflow-clip bg-[#0b0b0b] text-white">
      {/* Dark atmospheric background */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <Image
          src="/images/timo/hero-bg.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#0b0b0b]/80 to-[#0b0b0b]/95" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col gap-16 px-5 pt-20 pb-10 md:px-8 md:pt-28 md:pb-12">
        {/* Main row: Brand + Socials on left, 2-column directory on right */}
        <div className="flex flex-col gap-14 md:flex-row md:justify-between">
          <div className="flex flex-col justify-between gap-8 md:flex-1">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <Link
                href="/"
                className="flex w-fit items-center gap-3 text-2xl font-medium tracking-tight text-white md:text-3xl"
              >
                <Image
                  src={SITE_INFO.logo}
                  alt="TIMO FIRST CLASS Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover ring-1 ring-white/20"
                />
                <span>TIMO FIRST CLASS</span>
              </Link>
              <p className="max-w-[240px] text-sm leading-snug font-medium text-neutral-400">
                Make a statement with your cut.
              </p>
            </div>

            <ul className="flex items-center gap-3">
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#f59e0b] hover:bg-[#f59e0b] hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <rect width="18" height="18" x="3" y="3" rx="4.5" />
                    <circle cx="12" cy="12" r="3.75" />
                    <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#f59e0b] hover:bg-[#f59e0b] hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M4.5 3.75h4.5l10.5 16.5H15L4.5 3.75Z" />
                    <path d="M10.676 13.456 4.5 20.25" />
                    <path d="M19.5 3.75 13.324 10.544" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href={SITE_INFO.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#f59e0b] hover:bg-[#f59e0b] hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${SITE_INFO.phone.replace(/[^+\d]/g, "")}`}
                  aria-label="Call Studio"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#f59e0b] hover:bg-[#f59e0b] hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </a>
              </li>
            </ul>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:flex-1"
          >
            <div className="flex flex-col gap-4">
              <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
                Navigation
              </p>
              <ul className="flex flex-col items-start gap-3">
                {FOOTER_NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="nav-link relative flex flex-col gap-0.5 text-lg font-medium text-neutral-200 transition-colors hover:text-white"
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className="nav-link-line h-px bg-[#f59e0b]"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
                Studio &amp; Booking
              </p>
              <ul className="flex flex-col items-start gap-3">
                {FOOTER_STUDIO.map((item) => (
                  <li key={item.href}>
                    {item.external ? (
                      <a
                        href={item.href}
                        className="nav-link relative flex flex-col gap-0.5 text-lg font-medium text-neutral-200 transition-colors hover:text-white"
                      >
                        <span>{item.label}</span>
                        <span
                          aria-hidden="true"
                          className="nav-link-line h-px bg-white/60"
                        />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="nav-link relative flex flex-col gap-0.5 text-lg font-medium text-neutral-200 transition-colors hover:text-white"
                      >
                        <span>{item.label}</span>
                        <span
                          aria-hidden="true"
                          className="nav-link-line h-px bg-white/60"
                        />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-2 space-y-1 text-xs leading-relaxed text-neutral-400">
                <p>{SITE_INFO.address}, {SITE_INFO.city}</p>
                <p>Mon – Sun: 7AM – 8PM · Free WiFi &amp; Parking</p>
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom credit strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-neutral-500">
          <p>© 2026 {SITE_INFO.name}.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/terms"
              className="transition-colors hover:text-white"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/privacy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <OpenCookieSettingsButton
              label="Cookie Settings"
              className="transition-colors hover:text-[#fbbf24]"
            />
            <span className="font-mono text-neutral-400">{SITE_INFO.phone}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
