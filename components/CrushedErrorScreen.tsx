"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SITE_INFO } from "@/lib/barbershop-data";

export type ErrorCodeType = "400" | "403" | "404" | "500" | "503" | "maintenance";

interface CrushedErrorScreenProps {
  code: ErrorCodeType;
  title?: string;
  description?: string;
  onRetry?: () => void;
}

const DEFAULT_COPY: Record<
  ErrorCodeType,
  { title: string; description: string; displayCode: string }
> = {
  "400": {
    displayCode: "400",
    title: "Bad request",
    description:
      "The request could not be understood or is missing required details. Go back, or head over to",
  },
  "403": {
    displayCode: "403",
    title: "Access restricted",
    description:
      "You don’t have permission to view this area with your current role. Go back, or head over to",
  },
  "404": {
    displayCode: "404",
    title: "Page not found",
    description:
      "The Page you are looking for doesn’t exist or another error occurred. Go back, or head over to",
  },
  "500": {
    displayCode: "500",
    title: "Internal server error",
    description:
      "Something broke on our end while loading this page. Try again, go back, or head over to",
  },
  "503": {
    displayCode: "503",
    title: "Service unavailable",
    description:
      "Our servers are temporarily overloaded or refreshing. Please try again shortly, or head over to",
  },
  maintenance: {
    displayCode: "503",
    title: "Site is Under maintenance",
    description: "You can still reach us at our social media accounts",
  },
};

function CrushedNumberSvg({ code }: { code: string }) {
  const digits = code.split("");

  return (
    <div
      aria-label={code}
      className="relative mx-auto flex items-center justify-center select-none"
    >
      <svg
        viewBox="0 0 360 124"
        className="h-auto w-[320px] max-w-full sm:w-[380px] md:w-[420px]"
        role="img"
        aria-label={`Error ${code}`}
      >
        <defs>
          {/* Left-top crushed shard clip */}
          <clipPath id="crushed-top-left">
            <polygon points="0,0 215,0 165,58 105,46 0,72" />
          </clipPath>
          {/* Center-right crushed shard clip */}
          <clipPath id="crushed-mid-right">
            <polygon points="215,0 360,0 360,68 250,55 165,58" />
          </clipPath>
          {/* Bottom-left crushed shard clip */}
          <clipPath id="crushed-bot-left">
            <polygon points="0,72 105,46 165,58 148,124 0,124" />
          </clipPath>
          {/* Bottom-right crushed shard clip */}
          <clipPath id="crushed-bot-right">
            <polygon points="165,58 250,55 360,68 360,124 148,124" />
          </clipPath>
        </defs>

        {/* Subtle gold fracture glow underneath */}
        <g opacity="0.22">
          <text
            x="180"
            y="98"
            textAnchor="middle"
            fill="#e58e1a"
            fontSize="108"
            fontWeight="800"
            letterSpacing="-4"
            fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          >
            {digits.join("")}
          </text>
        </g>

        {/* Crushed / displaced black text shards */}
        <g clipPath="url(#crushed-top-left)" transform="translate(-2.5, -2) rotate(-0.8 120 40)">
          <text
            x="180"
            y="98"
            textAnchor="middle"
            fill="#111111"
            fontSize="108"
            fontWeight="800"
            letterSpacing="-4"
            fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          >
            {digits.join("")}
          </text>
        </g>

        <g clipPath="url(#crushed-mid-right)" transform="translate(2.5, -1.5) rotate(0.9 250 40)">
          <text
            x="180"
            y="98"
            textAnchor="middle"
            fill="#111111"
            fontSize="108"
            fontWeight="800"
            letterSpacing="-4"
            fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          >
            {digits.join("")}
          </text>
        </g>

        <g clipPath="url(#crushed-bot-left)" transform="translate(-1.5, 2.5) rotate(0.7 90 95)">
          <text
            x="180"
            y="98"
            textAnchor="middle"
            fill="#111111"
            fontSize="108"
            fontWeight="800"
            letterSpacing="-4"
            fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          >
            {digits.join("")}
          </text>
        </g>

        <g clipPath="url(#crushed-bot-right)" transform="translate(2, 2) rotate(-0.6 250 95)">
          <text
            x="180"
            y="98"
            textAnchor="middle"
            fill="#111111"
            fontSize="108"
            fontWeight="800"
            letterSpacing="-4"
            fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          >
            {digits.join("")}
          </text>
        </g>

        {/* Gold lightning-like fracture cracks across the crushed digits */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline
            points="52,70 98,48 135,54 168,58 214,16"
            stroke="#e58e1a"
            strokeWidth="2.8"
          />
          <polyline
            points="168,58 156,88 148,114"
            stroke="#d97706"
            strokeWidth="2.4"
          />
          <polyline
            points="168,58 248,55 304,67"
            stroke="#fbbf24"
            strokeWidth="2.2"
          />
          {/* Fine secondary gold hairline cracks */}
          <polyline
            points="98,48 88,24 102,12"
            stroke="#f59e0b"
            strokeWidth="1.5"
          />
          <polyline
            points="248,55 268,36 286,32"
            stroke="#e58e1a"
            strokeWidth="1.4"
          />
          <polyline
            points="156,88 188,96 202,110"
            stroke="#f59e0b"
            strokeWidth="1.3"
          />
        </g>
      </svg>
    </div>
  );
}

export function CrushedErrorScreen({
  code,
  title,
  description,
  onRetry,
}: CrushedErrorScreenProps) {
  const router = useRouter();
  const copy = DEFAULT_COPY[code];
  const resolvedTitle = title ?? copy.title;
  const resolvedDescription = description ?? copy.description;

  useEffect(() => {
    document.body.dataset.hideChrome = "true";
    window.dispatchEvent(new CustomEvent("timo:chrome-change"));
    return () => {
      delete document.body.dataset.hideChrome;
      window.dispatchEvent(new CustomEvent("timo:chrome-change"));
    };
  }, []);

  if (code === "maintenance") {
    return (
      <div
        data-crushed-error="true"
        className="flex min-h-[100svh] w-full flex-col items-center justify-center bg-white px-5 py-12 text-center text-[#111111]"
      >
        <div className="w-full max-w-md space-y-6">
          <CrushedNumberSvg code="503" />

          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              {resolvedTitle}
            </h1>
            <p className="mx-auto max-w-xs text-sm leading-relaxed text-[#6e6e6e] sm:text-base">
              {resolvedDescription}
            </p>
          </div>

          {/* Monochrome social circles */}
          <ul className="flex items-center justify-center gap-3">
            <li>
              <a
                href={SITE_INFO.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] text-[#111111] transition-colors hover:border-[#e58e1a] hover:text-[#d97706]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="h-4 w-4"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] text-[#111111] transition-colors hover:border-[#e58e1a] hover:text-[#d97706]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="h-4 w-4"
                >
                  <rect width="18" height="18" x="3" y="3" rx="4.5" />
                  <circle cx="12" cy="12" r="3.75" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] text-[#111111] transition-colors hover:border-[#e58e1a] hover:text-[#d97706]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="h-4 w-4"
                >
                  <path d="M4.5 3.75h4.5l10.5 16.5H15L4.5 3.75Z" />
                  <path d="M10.676 13.456 4.5 20.25" />
                  <path d="M19.5 3.75 13.324 10.544" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href={`tel:${SITE_INFO.phone.replace(/[^+\d]/g, "")}`}
                aria-label="Call studio"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] text-[#111111] transition-colors hover:border-[#e58e1a] hover:text-[#d97706]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="h-4 w-4"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </a>
            </li>
          </ul>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 text-xs text-[#6e6e6e]">
            <span>Send us an Email</span>
            <a
              href={`mailto:${SITE_INFO.email}`}
              className="rounded-lg border border-[#d4d4d4] px-3 py-1.5 font-medium text-[#111111] transition-colors hover:border-[#e58e1a] hover:text-[#d97706]"
            >
              {SITE_INFO.email}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-crushed-error="true"
      className="flex min-h-[100svh] w-full flex-col items-center justify-center bg-white px-5 py-12 text-center text-[#111111]"
    >
      <div className="w-full max-w-md space-y-6">
        <CrushedNumberSvg code={copy.displayCode} />

        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            {resolvedTitle}
          </h1>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#6e6e6e] sm:text-base">
            {resolvedDescription}{" "}
            <Link
              href="/"
              className="font-semibold text-[#d97706] underline decoration-[#e58e1a]/50 underline-offset-4 transition-colors hover:text-[#111111]"
            >
              Home
            </Link>
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => router.back()}
            className="cursor-pointer rounded-full border border-[#e5e5e5] bg-white px-5 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            Go Back
          </button>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-full bg-[#111111] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#262626]"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
