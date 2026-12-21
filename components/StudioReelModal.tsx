"use client";

import Image from "next/image";
import { useRef } from "react";
import { RollButton } from "./RollButton";

export function StudioReelModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openModal = () => {
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  return (
    <>
      <div className="mono-card group relative overflow-hidden rounded-3xl bg-[#111111]">
        <div className="relative aspect-[16/9] min-h-[340px] w-full md:aspect-[21/9]">
          <Image
            src="/images/timo/hero-bg.webp"
            alt="Inside TIMO FIRST CLASS Barber Shop in Blantyre"
            fill
            sizes="(max-width: 1400px) 100vw, 1400px"
            className="mono-card-photo object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20"
          />

          <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-10">
            <div className="flex items-center justify-end gap-4">
              <span className="font-mono text-xs text-white/80">
                01:45 STUDIO REEL
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-md space-y-2">
                <h3 className="type-h3 text-white">
                  Visit Chirimba, Blantyre.
                </h3>
                <p className="text-sm leading-relaxed text-white/85">
                  100m from the M1 road at Lunzu Stage—hygienic stations,
                  spacious parking, and a classy lounge with free WiFi.
                </p>
              </div>

              <button
                type="button"
                onClick={openModal}
                aria-label="Open studio tour preview"
                className="inline-flex w-fit cursor-pointer items-center gap-3 rounded-full border border-white/25 bg-white/15 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-[#111111]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#111111]">
                  <svg
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-3.5 w-3.5 translate-x-[1px]"
                  >
                    <path d="M4 3.2v9.6a.5.5 0 0 0 .76.43l8-4.8a.5.5 0 0 0 0-.86l-8-4.8A.5.5 0 0 0 4 3.2Z" />
                  </svg>
                </span>
                <span>Preview Studio Tour</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="studio-reel-title"
        className="editorial-dialog w-full rounded-3xl"
      >
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b border-[#e5e5e5] px-6 py-4">
            <div>
              <p className="font-mono text-xs text-[#6e6e6e] uppercase">
                TIMO FIRST CLASS — Blantyre, Malawi
              </p>
              <h1 id="studio-reel-title" className="text-lg font-semibold text-[#111111]">
                Chirimba Studio &amp; Facilities
              </h1>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close studio tour modal"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#f2f2f2] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl md:col-span-2">
              <Image
                src="/images/timo/shop-exterior-wide.webp"
                alt="TIMO FIRST CLASS Executive Barber Shop exterior in Blantyre"
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover object-center"
              />
            </div>
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#f7f7f7] p-5">
              <div className="space-y-3">
                <p className="font-mono text-xs text-[#6e6e6e] uppercase">
                  Shop Highlights
                </p>
                <p className="text-sm leading-relaxed text-[#525252]">
                  Located at Lunzu Stage along M1 Road in Chirimba, Blantyre.
                  Open Mon–Sun 7AM–8PM with experienced barbers, hygienic
                  stations, free WiFi, and secure parking.
                </p>
              </div>
              <RollButton href="/signup" variant="primary" size="md">
                Book Your Chair
              </RollButton>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
