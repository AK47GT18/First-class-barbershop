import type { Metadata } from "next";
import Link from "next/link";
import { SITE_INFO } from "@/lib/barbershop-data";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions governing bookings, loyalty points, referrals, and studio services at TIMO FIRST CLASS Barber Shop.",
};

const SECTIONS = [
  {
    id: "membership",
    title: "1. Accounts & Membership Registration",
    body: [
      "Each customer account at TIMO FIRST CLASS Barber Shop is tied to one valid Malawian mobile phone number and a 6-digit personal PIN. One phone number may hold only one loyalty account.",
      "Signing in with an incorrect PIN 5 consecutive times temporarily locks account sign-in for 15 minutes for your protection. Forgotten PINs can be reset at the studio counter after verifying your physical card or identity.",
    ],
  },
  {
    id: "bookings",
    title: "2. Online Bookings, Holds & Cancellations",
    body: [
      "All online bookings are priced in Malawian Kwacha (MWK) and confirmed once online payment is verified. Unpaid pending slot holds are automatically released after 15 minutes.",
      "You may cancel or reschedule free of charge up to 3 hours before your scheduled appointment time. Eligible cancellations receive a full refund to the original payment method.",
    ],
  },
  {
    id: "loyalty",
    title: "3. Loyalty Points & Rewards",
    body: [
      "Registered members earn 1 loyalty point for every 1,000 MWK paid for completed grooming services (rounded down per visit), +5 points for submitting verified visit feedback, and +5 points when an invited friend completes registration with a new phone number.",
      "50 points may be redeemed for a 50% discount on one service per visit. Points cannot go negative and expire automatically after 12 consecutive months without account activity (with a 30-day advance warning in your portal).",
    ],
  },
  {
    id: "referrals",
    title: "4. Invitations & Barber Referrals",
    body: [
      "Customer invitation points are awarded only upon completed registration by a genuinely new phone number. Clicking or sharing links alone does not earn points, and self-referrals are excluded.",
    ],
  },
  {
    id: "studio-conduct",
    title: "5. Studio Conduct & Pricing Updates",
    body: [
      "Service prices, rewards, and promotional offers are managed by studio administration and apply prospectively to future visits and bookings without altering past receipts.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-white text-[#111111]">
      {/* Sub-Hero */}
      <section className="relative overflow-hidden bg-[#111111] px-5 pt-32 pb-16 text-white md:px-8 md:pt-40 md:pb-20">
        <div className="mx-auto max-w-[1000px]">
          <p className="font-mono text-xs font-medium tracking-widest text-[#fbbf24] uppercase">
            Legal &amp; Studio Policy
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-300 md:text-base">
            Clear rules for appointments, loyalty points, referrals, and digital
            portal usage at {SITE_INFO.fullName}.
          </p>
          <p className="mt-4 font-mono text-xs text-neutral-400">
            Effective Date: December 2026 · {SITE_INFO.address}, {SITE_INFO.city}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-[1000px] px-5 py-14 md:px-8 md:py-20">
        <div className="space-y-10">
          {SECTIONS.map((sec) => (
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
              Questions about these terms?
            </p>
            <p className="mt-0.5 text-xs text-[#6e6e6e]">
              Reach us at {SITE_INFO.email} or call {SITE_INFO.phone}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/privacy"
              className="rounded-full border border-[#e5e5e5] bg-white px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/contact"
              className="rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#262626]"
            >
              Contact Studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
