"use client";

import Image from "next/image";
import { useState } from "react";
import type { Barber } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function BarberShowcase({ barbers }: { barbers: Barber[] }) {
  const [selectedId, setSelectedId] = useState<string>(barbers[0]?.id ?? "");
  const active = barbers.find((b) => b.id === selectedId) ?? barbers[0];

  return (
    <div className="flex flex-col gap-10">
      {/* Top Editorial Header */}
      <div className="flex flex-col gap-6">
        <h2 className="type-h2 max-w-2xl text-[#111111]">
          Hands trained in{" "}
          <span className="text-[#737373]">
            hygiene, precision, and craft.
          </span>
        </h2>

        <div className="grid grid-cols-1 gap-6 border-t border-[#e5e5e5] pt-6 md:grid-cols-12">
          <p className="text-xs font-semibold tracking-wider text-[#111111] uppercase md:col-span-5">
            TIMO FIRST CLASS started in Chirimba with a commitment to quality
            grooming at affordable prices.
          </p>
          <p className="text-sm leading-relaxed text-[#6e6e6e] md:col-span-7">
            Click any barber below to inspect their specialty and view real cuts
            they have provided before choosing your chair.
          </p>
        </div>
      </div>

      {/* 4-Column Staff Cards (No staff portraits — clean typographic selector cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {barbers.map((barber) => {
          const isSelected = barber.id === active?.id;
          return (
            <button
              key={barber.id}
              type="button"
              onClick={() => setSelectedId(barber.id)}
              aria-pressed={isSelected}
              className={`mono-card flex cursor-pointer flex-col justify-between gap-6 rounded-2xl border p-6 text-left transition-all duration-300 ${
                isSelected
                  ? "border-[#111111] bg-[#f7f7f7] ring-1 ring-[#111111]"
                  : "border-[#e5e5e5] bg-white hover:border-[#111111]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                    isSelected
                      ? "bg-[#111111] text-white"
                      : "bg-[#f2f2f2] text-[#111111]"
                  }`}
                >
                  {getInitials(barber.name)}
                </span>
                <span className="font-mono text-xs text-[#6e6e6e]">
                  {barber.experience}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#111111]">
                  {barber.name}
                </h3>
                <p className="text-xs text-[#6e6e6e]">{barber.role}</p>
                <p className="pt-1 font-mono text-[11px] text-[#e58e1a]">
                  View {barber.cuts.length} cuts →
                </p>
              </div>
            </button>
          );
        })}

        {/* 4th Card: Studio Standard Quote Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#111111] p-6 text-white">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-widest text-white/60 uppercase">
              Studio Standard
            </span>
            <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
          </div>

          <blockquote className="my-5 text-sm leading-relaxed font-medium text-white/95">
            “Hygienic stations, welcoming vibes, and sharp precision—every
            client leaves looking their best.”
          </blockquote>

          <div className="space-y-3 border-t border-white/15 pt-4">
            <div>
              <p className="text-sm font-semibold text-white">
                {active?.name ?? "Timo Banda"}
              </p>
              <p className="text-xs text-white/65">
                {active?.specialty ?? "VIP Cuts & Precision Fades"}
              </p>
            </div>
            <RollButton href="/portal" variant="glass" size="sm">
              Book Now
            </RollButton>
          </div>
        </div>
      </div>

      {/* Selected Barber Bio + Cuts Portfolio Grid */}
      {active && (
        <div
          key={active.id}
          className="form-switch-anim space-y-6 rounded-3xl border border-[#ececec] bg-[#f7f7f7] p-6 md:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#e5e5e5] pb-5 md:flex-row md:items-center">
            <div className="space-y-1">
              <p className="font-mono text-xs font-medium text-[#111111] uppercase">
                {active.name} · {active.role}
              </p>
              <p className="max-w-3xl text-sm leading-relaxed text-[#525252]">
                {active.bio}
              </p>
            </div>
            <div className="shrink-0 font-mono text-xs text-[#6e6e6e] md:text-right">
              <span className="block font-semibold text-[#111111]">
                {active.specialty}
              </span>
              <span>{active.experience} Experience</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111111]">
                Cuts provided by {active.name}
              </h3>
              <span className="font-mono text-xs text-[#6e6e6e]">
                {active.cuts.length} featured works
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {active.cuts.map((cut) => (
                <div
                  key={cut.title}
                  className="mono-card overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={cut.image}
                      alt={`${cut.title} by ${active.name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 320px"
                      className="mono-card-photo object-cover object-[50%_28%]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-4">
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {cut.title}
                      </p>
                      <p className="text-xs text-[#6e6e6e]">
                        {cut.service}
                        {cut.clientName ? ` · Client: ${cut.clientName}` : ""}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#111111]">
                      {cut.price}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
