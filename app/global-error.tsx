"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-[100svh] w-full flex-col items-center justify-center bg-white px-6 py-12 text-center text-[#111111]">
        <div className="w-full max-w-md space-y-5">
          <svg
            viewBox="0 0 360 124"
            className="mx-auto h-auto w-[250px] sm:w-[320px]"
            role="img"
            aria-label="Error 500"
          >
            <defs>
              <clipPath id="ge-top">
                <polygon points="0,0 215,0 165,58 105,46 0,72" />
              </clipPath>
              <clipPath id="ge-bot">
                <polygon points="0,72 105,46 165,58 360,68 360,124 0,124" />
              </clipPath>
            </defs>
            <text
              x="180"
              y="98"
              textAnchor="middle"
              fill="#111111"
              fontSize="108"
              fontWeight="800"
              letterSpacing="-4"
              clipPath="url(#ge-top)"
              transform="translate(-2,-2) rotate(-0.8 120 40)"
            >
              500
            </text>
            <text
              x="180"
              y="98"
              textAnchor="middle"
              fill="#111111"
              fontSize="108"
              fontWeight="800"
              letterSpacing="-4"
              clipPath="url(#ge-bot)"
              transform="translate(2,2) rotate(0.6 250 95)"
            >
              500
            </text>
            <polyline
              points="52,70 98,48 168,58 248,55 304,67"
              fill="none"
              stroke="#e58e1a"
              strokeWidth="2.8"
            />
          </svg>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Internal server error
          </h1>
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#6e6e6e]">
            A critical error occurred while rendering this page. Try again or
            return{" "}
            <Link
              href="/"
              className="font-semibold text-[#d97706] underline underline-offset-4"
            >
              Home
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer rounded-full bg-[#111111] px-5 py-2 text-xs font-medium text-white"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
