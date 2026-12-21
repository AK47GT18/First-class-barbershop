import type { Metadata } from "next";
import Link from "next/link";
import { OpenCookieSettingsButton } from "@/components/OpenCookieSettingsButton";
import { SITE_INFO } from "@/lib/barbershop-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How TIMO FIRST CLASS Barber Shop collects, protects, and uses customer data, session cookies, and private feedback.",
};

const PRIVACY_SECTIONS = [
  {
    id: "data-collected",
    title: "1. Information We Collect",
    body: [
      "When you register at TIMO FIRST CLASS, we collect only your full name, Malawian mobile phone number, and your 6-digit PIN (stored securely hashed). Providing an email address is completely optional.",
      "We also record your digital/physical QR customer code, completed service visits, loyalty point ledger, and online booking references.",
    ],
  },
  {
    id: "no-sms-marketing",
    title: "2. Zero SMS or Phone-Number Marketing",
    body: [
      "Your phone number is used strictly for account identification, check-in verification, and essential booking notices—never for promotional SMS blasts or phone marketing.",
      "Promotional offers are delivered inside your Customer Portal and, only if you provided an email and kept promotions enabled, by email.",
    ],
  },
  {
    id: "private-reviews",
    title: "3. Private Admin-Only Barber Feedback",
    body: [
      "Ratings and written comments submitted after a visit are strictly private and visible only to authorized Shop Administrators for quality improvement. They are never published publicly or shown to individual barbers.",
    ],
  },
  {
    id: "cookies-session",
    title: "4. Cookies & Session Memory",
    body: [
      "Essential cookies keep your active login session, QR check-in pass, and pending booking holds secure. Optional functional cookies remember the exact page, portal tab, and scroll position you were viewing if you refresh or return later.",
      "You can update or withdraw optional cookie preferences at any time using the Cookie Settings control below.",
    ],
  },
  {
    id: "security",
    title: "5. Data Security & Access Control",
    body: [
      "Access to customer records, commission logs, and financial reports is enforced on the server by role. Staff accounts only view their own bookings and commission, and all sensitive actions are recorded in an immutable audit log.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-white text-[#111111]">
      {/* Sub-Hero */}
      <section className="relative overflow-hidden bg-[#111111] px-5 pt-32 pb-16 text-white md:px-8 md:pt-40 md:pb-20">
        <div className="mx-auto max-w-[1000px]">
          <p className="font-mono text-xs font-medium tracking-widest text-[#fbbf24] uppercase">
            Privacy &amp; Data Protection
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-300 md:text-base">
            How we protect your identity, loyalty balance, private reviews, and
            cookie preferences at {SITE_INFO.fullName}.
          </p>
          <p className="mt-4 font-mono text-xs text-neutral-400">
            Last Updated: December 2026 · {SITE_INFO.address}, {SITE_INFO.city}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-[1000px] px-5 py-14 md:px-8 md:py-20">
        <div className="space-y-10">
          {PRIVACY_SECTIONS.map((sec) => (
            <article
              key={sec.id}
              id={sec.id}
              className="border-b border-[#ececec] pb-8 last:border-b-0"
            >
              <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
                {sec.title}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#525252] md:text-[15px]">
                {sec.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#f7f7f7] p-6">
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              Manage Your Cookie &amp; Session Preferences
            </p>
            <p className="mt-0.5 text-xs text-[#6e6e6e]">
              Toggle page/section memory or analytics cookies anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <OpenCookieSettingsButton
              label="Open Cookie Settings"
              className="rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#262626]"
            />
            <Link
              href="/terms"
              className="rounded-full border border-[#e5e5e5] bg-white px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
