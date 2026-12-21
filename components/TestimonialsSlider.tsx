"use client";

import { useState } from "react";
import type { Testimonial } from "@/lib/barbershop-data";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TestimonialsSlider({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  // Group into slides of 3 reviews each (2 slides for 6 reviews)
  const slides: Testimonial[][] = [];
  for (let i = 0; i < testimonials.length; i += 3) {
    slides.push(testimonials.slice(i, i + 3));
  }

  const [activeSlide, setActiveSlide] = useState(0);
  const totalSlides = slides.length;

  const goTo = (index: number) => {
    setActiveSlide(Math.max(0, Math.min(index, totalSlides - 1)));
  };

  return (
    <div
      role="region"
      aria-label="Client testimonials slider"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(activeSlide + 1);
        if (e.key === "ArrowLeft") goTo(activeSlide - 1);
      }}
      className="flex flex-col gap-6 focus:outline-none"
    >
      {/* Smooth Sliding 3-Column Track */}
      <div className="overflow-hidden">
        <div
          style={{
            transform: `translate3d(-${activeSlide * 100}%, 0, 0)`,
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="flex transition-transform duration-700"
        >
          {slides.map((group, slideIdx) => {
            const isCurrent = slideIdx === activeSlide;
            return (
              <div
                key={slideIdx}
                aria-hidden={!isCurrent}
                className={`grid w-full shrink-0 grid-cols-1 gap-4 transition-all duration-700 md:grid-cols-3 ${
                  isCurrent
                    ? "scale-100 opacity-100"
                    : "scale-[0.97] opacity-40"
                }`}
              >
                {group.map((t, cardIdx) => (
                  <article
                    key={t.id}
                    style={{
                      transitionDelay: isCurrent ? `${cardIdx * 70}ms` : "0ms",
                    }}
                    className="mono-card flex h-full flex-col justify-between gap-6 rounded-3xl border border-[#ececec] bg-[#f7f7f7] p-7 transition-all duration-500"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          aria-label={`${t.rating} out of 5 stars`}
                          className="text-sm tracking-widest text-[#e58e1a]"
                        >
                          {"★".repeat(t.rating)}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[#6e6e6e] uppercase">
                          {t.service}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#262626] md:text-base">
                        “{t.quote}”
                      </p>
                    </div>

                    <div className="flex items-center gap-3.5 border-t border-[#e5e5e5] pt-4">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-semibold text-white"
                      >
                        {getInitials(t.name)}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#111111]">
                          {t.name}
                        </p>
                        <p className="text-xs text-[#6e6e6e]">{t.role}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Slider Controls: Dots + Prev/Next */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          {slides.map((_, idx) => {
            const isActive = idx === activeSlide;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Show reviews ${idx * 3 + 1} to ${Math.min(
                  (idx + 1) * 3,
                  testimonials.length
                )}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => goTo(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-8 bg-[#111111]"
                    : "w-2 bg-[#d4d4d4] hover:bg-[#8c8c8c]"
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(activeSlide - 1)}
            disabled={activeSlide === 0}
            aria-label="Previous 3 reviews"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] bg-[#f7f7f7] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => goTo(activeSlide + 1)}
            disabled={activeSlide >= totalSlides - 1}
            aria-label="Next 3 reviews"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] bg-[#f7f7f7] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
