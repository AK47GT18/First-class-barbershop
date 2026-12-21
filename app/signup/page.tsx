import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { SignUpForm } from "@/components/SignUpForm";

export const metadata: Metadata = {
  title: "Sign Up & Log In",
  description:
    "Create your Noir & Blade client profile, save your cut notes, and reserve your chair.",
};

export default function SignUpPage() {
  return (
    <div className="grid min-h-[100svh] w-full grid-cols-1 bg-white text-[#111111] lg:h-[100svh] lg:grid-cols-12 lg:overflow-hidden">
      {/* Left Side-View Image Panel (Desktop) */}
      <div className="relative hidden overflow-hidden bg-[#111111] lg:col-span-5 lg:block">
        <Image
          src="/images/timo/hero-bg.webp"
          alt="TIMO FIRST CLASS Barber Shop interior"
          fill
          priority
          sizes="42vw"
          className="hero-photo-zoom object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/55"
        />
        <div className="relative z-10 flex h-full flex-col justify-between p-10 pt-28 text-white">
          <div className="flex items-center">
            <span className="font-mono text-xs tracking-widest text-white/80 uppercase">
              TIMO FIRST CLASS · Member Portal
            </span>
          </div>
          <div className="max-w-sm space-y-3">
            <h2 className="type-h3 text-white">
              Make a statement with your cut. Earn 1 point per MWK 1,000 spent.
            </h2>
            <p className="text-sm text-white/75">
              Chirimba along M1 Road, Lunzu Stage · Blantyre, Malawi
            </p>
          </div>
        </div>
      </div>

      {/* Right Full-Page Wavy Header + Form */}
      <div className="flex flex-col bg-white lg:col-span-7">
        <Suspense
          fallback={
            <div className="min-h-[600px] w-full animate-pulse bg-[#f7f7f7]" />
          }
        >
          <SignUpForm />
        </Suspense>
      </div>
    </div>
  );
}
