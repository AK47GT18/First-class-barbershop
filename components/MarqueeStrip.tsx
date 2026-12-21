"use client";

import { useState } from "react";

const MARQUEE_ITEMS = [
  "VIP Cut · MWK 5,000",
  "Basic Cut · MWK 3,000",
  "Cut & Wash · MWK 5,000",
  "Kids Cut · MWK 2,000",
  "Facial Treatment · MWK 10,000",
  "Hair Conditioning · MWK 6,000",
  "1,000 MWK = 1 Loyalty Point",
  "50 Points = 50% Off",
  "Open Mon–Sun · 7AM–8PM",
  "Chirimba · Lunzu Stage · Free WiFi",
];

export function MarqueeStrip() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="w-full border-y border-[#ececec] bg-[#fafafa]">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 md:px-8">
        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div
            data-paused={paused}
            className="marquee-track items-center gap-8"
          >
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                aria-hidden={idx >= MARQUEE_ITEMS.length}
                className="flex items-center gap-8 text-xs font-medium tracking-wider whitespace-nowrap text-[#111111] uppercase"
              >
                <span>{item}</span>
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#e58e1a]" />
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Play service ticker" : "Pause service ticker"}
          className="shrink-0 cursor-pointer rounded-full border border-[#e5e5e5] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
        >
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    </div>
  );
}
