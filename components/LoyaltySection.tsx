"use client";

import Image from "next/image";
import { useState } from "react";
import { SITE_INFO } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

const SPEND_PRESETS = [
  { label: "Basic Cut", mwk: 3000 },
  { label: "VIP Cut", mwk: 5000 },
  { label: "Cut + Conditioning", mwk: 11000 },
  { label: "VIP + Facial", mwk: 15000 },
  { label: "Monthly Regular", mwk: 25000 },
];

export function LoyaltySection() {
  const [selectedMwk, setSelectedMwk] = useState(15000);
  const [includeFeedback, setIncludeFeedback] = useState(true);
  const [includeReferral, setIncludeReferral] = useState(false);

  const basePoints = Math.floor(selectedMwk / 1000);
  const bonusPoints = (includeFeedback ? 5 : 0) + (includeReferral ? 5 : 0);
  const totalPoints = basePoints + bonusPoints;
  const progressPct = Math.min(100, Math.round((totalPoints / 50) * 100));

  return (
    <div className="grid grid-cols-1 gap-8 rounded-3xl border border-[#ececec] bg-[#fafafa] p-6 md:p-10 lg:grid-cols-12 lg:items-center">
      {/* Left: Interactive Points Calculator */}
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

        {/* Spend Presets */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#525252]">
            Simulate your visit spend:
          </p>
          <div className="flex flex-wrap gap-2">
            {SPEND_PRESETS.map((preset) => {
              const active = selectedMwk === preset.mwk;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSelectedMwk(preset.mwk)}
                  className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#111111] text-white"
                      : "border border-[#e5e5e5] bg-white text-[#525252] hover:border-[#111111] hover:text-[#111111]"
                  }`}
                >
                  {preset.label} · MWK {preset.mwk.toLocaleString()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bonus Point Toggles */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            aria-pressed={includeFeedback}
            onClick={() => setIncludeFeedback((p) => !p)}
            className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
              includeFeedback
                ? "border-[#111111] bg-white text-[#111111]"
                : "border-[#e5e5e5] bg-transparent text-[#6e6e6e]"
            }`}
          >
            {includeFeedback ? "✓ " : "+ "}Leave Visit Feedback (+5 pts)
          </button>
          <button
            type="button"
            aria-pressed={includeReferral}
            onClick={() => setIncludeReferral((p) => !p)}
            className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
              includeReferral
                ? "border-[#111111] bg-white text-[#111111]"
                : "border-[#e5e5e5] bg-transparent text-[#6e6e6e]"
            }`}
          >
            {includeReferral ? "✓ " : "+ "}Invite a Friend (+5 pts)
          </button>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <RollButton href="/portal" variant="primary" size="md">
            Open Customer QR Portal
          </RollButton>
          <RollButton href="/signup" variant="outline" size="md">
            Register Now
          </RollButton>
        </div>
      </div>

      {/* Right: Sleek Digital Black Loyalty Card Preview */}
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

          <div className="relative z-10 my-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-white/60">Points Earned</p>
              <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-white">
                {totalPoints}{" "}
                <span className="text-base font-normal text-white/60">pts</span>
              </p>
              <p className="mt-1 font-mono text-[11px] text-white/60">
                MWK {selectedMwk.toLocaleString()} spend ({basePoints} pts)
                {bonusPoints > 0 ? ` + ${bonusPoints} bonus` : ""}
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
              <span className="font-mono text-white">
                {totalPoints} / 50 pts ({progressPct}%)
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
