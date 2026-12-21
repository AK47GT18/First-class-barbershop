"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { GalleryItem } from "@/lib/barbershop-data";

const GALLERY_CATEGORIES = [
  "All",
  "VIP & Basic Cuts",
  "Treatments",
  "The Studio",
] as const;

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] =
    useState<(typeof GALLERY_CATEGORIES)[number]>("All");
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visibleItems =
    filter === "All" ? items : items.filter((item) => item.category === filter);

  const activeItem = visibleItems[selectedIndex] ?? visibleItems[0];

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
  };

  const showPrev = () => {
    setSelectedIndex((prev) =>
      prev === 0 ? visibleItems.length - 1 : prev - 1
    );
  };

  const showNext = () => {
    setSelectedIndex((prev) =>
      prev === visibleItems.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <>
      <div className="flex flex-col gap-10">
        <div
          role="tablist"
          aria-label="Filter gallery"
          className="flex flex-wrap gap-2"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(category);
                  setSelectedIndex(0);
                }}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openLightbox(idx)}
              className={`mono-card group relative cursor-pointer overflow-hidden rounded-3xl bg-[#f5f5f5] text-left ${
                item.aspect === "wide" && filter === "All"
                  ? "sm:col-span-2 aspect-[16/9]"
                  : "aspect-[4/5]"
              }`}
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 480px"
                className="mono-card-photo object-cover object-[50%_28%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div className="absolute right-6 bottom-6 left-6">
                <p className="font-mono text-xs text-white/75">
                  {item.barber}
                </p>
                <h2 className="mt-1 text-xl font-medium text-white">
                  {item.title}
                </h2>
              </div>
            </button>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="lightbox-title"
        className="editorial-dialog w-full rounded-3xl"
      >
        {activeItem && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-[#e5e5e5] px-6 py-4">
              <div>
                <p className="font-mono text-xs text-[#6e6e6e] uppercase">
                  {activeItem.category} — {activeItem.barber}
                </p>
                <h1 id="lightbox-title" className="text-lg font-semibold text-[#111111]">
                  {activeItem.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close image preview"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#f2f2f2] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full bg-[#111111]">
              <Image
                src={activeItem.image}
                alt={activeItem.title}
                fill
                sizes="(max-width: 960px) 92vw, 960px"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-[#e5e5e5] px-6 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-[#525252]">{activeItem.caption}</p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={showPrev}
                  className="cursor-pointer rounded-full bg-[#f2f2f2] px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="cursor-pointer rounded-full bg-[#f2f2f2] px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
