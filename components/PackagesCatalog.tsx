"use client";

import Image from "next/image";
import { useState } from "react";
import type { ServicePackage } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

const CATEGORIES = ["All", "Cuts", "Wash & Kids", "Treatments"] as const;

export function PackagesCatalog({ packages }: { packages: ServicePackage[] }) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");

  const filtered =
    activeCategory === "All"
      ? packages
      : packages.filter((p) => p.category === activeCategory);

  return (
    <div className="flex flex-col gap-10">
      <div
        role="tablist"
        aria-label="Filter service packages"
        className="flex flex-wrap gap-2"
      >
        {CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(category)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-[#111111] text-white"
                  : "bg-[#f2f2f2] text-[#525252] hover:bg-[#e5e5e5] hover:text-[#111111]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((pkg) => (
          <article
            key={pkg.id}
            id={pkg.slug}
            className="mono-card flex flex-col justify-between overflow-hidden rounded-3xl bg-[#f7f7f7] transition-colors hover:bg-[#f0f0f0]"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 440px"
                  className="mono-card-photo object-cover object-[50%_28%]"
                />
              </div>

              <div className="space-y-4 p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-semibold text-[#111111]">
                    {pkg.title}
                  </h2>
                  <span className="font-mono text-lg font-semibold text-[#111111]">
                    {pkg.price}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#6e6e6e]">
                  {pkg.subtitle}
                </p>

                <ul className="space-y-2 border-t border-[#e5e5e5] pt-4 text-sm text-[#525252]">
                  {pkg.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2">
              <RollButton
                href={`/signup?package=${pkg.slug}`}
                variant="primary"
                size="md"
              >
                Book This Session
              </RollButton>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
