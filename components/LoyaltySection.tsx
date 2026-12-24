"use client";

import Image from "next/image";
import { useState } from "react";
import { SITE_INFO } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

const CARD_TIERS = [
  {
    id: "cut",
    label: "1 VIP Cut",
    points: 5,
    spendLabel: "MWK 5,000 spend · 5 pts",
  },
  {
    id: "combo",
    label: "Combo + Review",
    points: 20,
    spendLabel: "MWK 15,000 + 5 review pts",
  },
  {
    id: "ready",
    label: "Reward Ready",
    points: 50,
    spendLabel: "50 pts reached · 50% OFF unlocked",
  },
];

export function LoyaltySection() {
  const [tierIndex, setTierIndex] = useState(2);
  const currentTier = CARD_TIERS[tierIndex] ?? CARD_TIERS[2];
  const progressPct = Math.min(100, Math.round((currentTier.points / 50) * 100));

  return (
    <div className="grid grid-cols-1 gap-8 rounded-3xl border border-[#ececec] bg-[#fafafa] p-6 md:p-10 lg:grid-cols-12 lg:items-center">
      {/* Left: Clear Loyalty Rules & CTAs */}
      <div className="space-y-6 lg:col-span-7">
        <div className="space-y-3">
          <p className="font-mono text-xs font-medium tracking-wider text-[#e58e1a] uppercase">
            First Class Rewards
          </p>
          <h2 className="type-h2 text-[#111111]">
            Every cut earns toward{" "}
            <span className="text-[#737373]">50% off your next visit.</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[#6e6e6e] md:text-base">
            Scan your personal QR loyalty card at check-in. Every{" "}
            <strong className="font-semibold text-[#111111]">
              MWK 1,000 = 1 point
            </strong>
            . Reach 50 points to unlock a 50% discount on any service.
          </p>
        </div>

        {/* Clean Scannable Earn & Redeem Breakdown */}
        <dl className="grid grid-cols-1 gap-3 border-y border-[#e5e5e5] py-5 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] font-semibold tracking-wide text-[#8c8c8c] uppercase">
              Earn Per Visit
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#111111]">
              MWK 1,000 = 1 pt
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] font-semibold tracking-wide text-[#8c8c8c] uppercase">
              Bonus Points
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#111111]">
              +5 Review · +5 Invite
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] font-semibold tracking-wide text-[#8c8c8c] uppercase">
              50-Point Reward
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#d97706]">
              50% Off Any Service
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 pt-1">
          <RollButton href="/portal" variant="primary" size="md">
            Open Customer QR Portal
          </RollButton>
          <RollButton href="/signup" variant="outline" size="md">
            Register Now
          </RollButton>
        </div>
      </div>

      {/* Right: Sleek Digital Black Loyalty Card Preview (Self-Contained Switcher) */}
      <div className="lg:col-span-5">
        <div className="float-slow relative overflow-hidden rounded-3xl bg-[#111111] p-7 text-white shadow-xl">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 h-52 w-52 rounded-full bg-[#e58e1a]/15 blur-3xl"
          />

          <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-5">
            <div className="flex items-center gap-3">
              <Image
                src={SITE_INFO.logo}
                alt="TIMO FIRST CLASS Logo"
                width={36}
                height={36}
                className="h-9 w-9 rounded-full object-cover ring-1 ring-white/25"
              />
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase">
                  TIMO FIRST CLASS
                </p>
                <p className="font-mono text-[11px] text-white/60">
                  DIGITAL MEMBER CARD
                </p>
              </div>
            </div>
            <span className="font-mono text-xs text-[#f59e0b]">ACTIVE</span>
          </div>

          {/* Inline Compact Segmented Switcher Inside Card */}
          <div
            role="tablist"
            aria-label="Member card milestone preview"
            className="relative z-10 mt-5 grid grid-cols-3 gap-1 rounded-full bg-white/10 p-1"
          >
            {CARD_TIERS.map((tier, idx) => {
              const active = tierIndex === idx;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTierIndex(idx)}
                  className={`cursor-pointer rounded-full py-1.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-white text-[#111111]"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>

          <div className="relative z-10 my-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-white/60">Points Balance</p>
              <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-white">
                {currentTier.points}{" "}
                <span className="text-base font-normal text-white/60">pts</span>
              </p>
              <p className="mt-1 font-mono text-[11px] text-white/65">
                {currentTier.spendLabel}
              </p>
            </div>

            {/* Decorative Geometric QR Badge */}
            <div
              aria-hidden="true"
              className="grid h-16 w-16 shrink-0 grid-cols-4 gap-1 rounded-xl bg-white p-2"
            >
              {[1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1].map(
                (cell, idx) => (
                  <span
                    key={idx}
                    className={`rounded-[2px] ${
                      cell ? "bg-[#111111]" : "bg-[#e5e5e5]"
                    }`}
                  />
                )
              )}
            </div>
          </div>

          {/* 50-Point Reward Progress */}
          <div className="relative z-10 space-y-2 border-t border-white/15 pt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/75">50% Discount Milestone</span>
              <span className="font-mono text-[#fbbf24]">
                {currentTier.points} / 50 pts ({progressPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#e58e1a] transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
