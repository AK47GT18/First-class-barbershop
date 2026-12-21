"use client";

import { useState } from "react";
import type { FaqItem } from "@/lib/barbershop-data";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[#e5e5e5] border-t border-b border-[#e5e5e5]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-5">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-base font-medium text-[#111111] transition-colors hover:text-[#525252] md:text-lg"
            >
              <span>{item.question}</span>
              <span
                aria-hidden="true"
                className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f2f2f2]"
              >
                <span className="h-[1.5px] w-2.5 bg-[#111111]" />
                <span
                  className={`absolute h-2.5 w-[1.5px] bg-[#111111] transition-transform duration-300 ${
                    isOpen ? "rotate-90 scale-y-0" : "rotate-0 scale-y-100"
                  }`}
                />
              </span>
            </button>
            <div
              id={`faq-panel-${item.id}`}
              data-open={isOpen}
              className="accordion-panel"
            >
              <div className="accordion-inner">
                <p className="pt-3 pr-8 text-sm leading-relaxed text-[#6e6e6e] md:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
