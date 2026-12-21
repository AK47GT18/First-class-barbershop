"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getCookiePrefs,
  saveCookiePrefs,
  type CookiePrefs,
} from "./SessionMemory";

const HIDDEN_ROUTES = [
  "/signup",
  "/400",
  "/403",
  "/404",
  "/500",
  "/maintenance",
];

export function CookieConsent() {
  const pathname = usePathname();
  const [bannerOpen, setBannerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [hideChrome, setHideChrome] = useState(false);
  const [prefs, setPrefs] = useState<CookiePrefs>({
    essential: true,
    functional: true,
    analytics: false,
  });

  useEffect(() => {
    const syncChrome = () => {
      setHideChrome(document.body.dataset.hideChrome === "true");
    };
    syncChrome();
    window.addEventListener("timo:chrome-change", syncChrome);

    try {
      const existing = window.localStorage.getItem("timo_cookie_prefs");
      if (!existing) {
        setBannerOpen(true);
      } else {
        setPrefs(getCookiePrefs());
      }
    } catch {
      setBannerOpen(true);
    }

    const openModalHandler = () => {
      setPrefs(getCookiePrefs());
      setModalOpen(true);
    };
    window.addEventListener("timo:open-cookie-settings", openModalHandler);

    return () => {
      window.removeEventListener("timo:chrome-change", syncChrome);
      window.removeEventListener("timo:open-cookie-settings", openModalHandler);
    };
  }, []);

  const isExcluded =
    hideChrome ||
    HIDDEN_ROUTES.includes(pathname) ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/portal") ||
    pathname.startsWith("/barber");

  const handleAcceptAll = () => {
    const next: CookiePrefs = {
      essential: true,
      functional: true,
      analytics: true,
    };
    setPrefs(next);
    saveCookiePrefs(next);
    setBannerOpen(false);
    setModalOpen(false);
  };

  const handleEssentialOnly = () => {
    const next: CookiePrefs = {
      essential: true,
      functional: false,
      analytics: false,
    };
    setPrefs(next);
    saveCookiePrefs(next);
    setBannerOpen(false);
    setModalOpen(false);
  };

  const handleSavePreferences = () => {
    saveCookiePrefs(prefs);
    setBannerOpen(false);
    setModalOpen(false);
  };

  if (isExcluded && !modalOpen) {
    return null;
  }

  return (
    <>
      {/* Compact bottom-left cookie banner */}
      {bannerOpen && !modalOpen && !isExcluded && (
        <aside
          aria-label="Cookie preferences"
          className="fixed bottom-4 left-4 z-40 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#e5e5e5] bg-white p-5 text-[#111111] shadow-xl sm:bottom-6 sm:left-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold tracking-tight text-[#111111]">
                Cookies &amp; Session Memory
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                We use essential cookies for your QR loyalty session and
                optional cookies to remember your exact page and section when
                you return. Read our{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-[#111111] underline decoration-[#e58e1a] underline-offset-2"
                >
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms"
                  className="font-medium text-[#111111] underline decoration-[#e58e1a] underline-offset-2"
                >
                  Terms
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAcceptAll}
              className="cursor-pointer rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#262626]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={handleEssentialOnly}
              className="cursor-pointer rounded-full border border-[#e5e5e5] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:bg-[#f7f7f7]"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-[#d97706] transition-colors hover:bg-[#fffbeb]"
            >
              Customize
            </button>
          </div>
        </aside>
      )}

      {/* Cookie Toggle Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#e5e5e5] bg-white p-6 text-[#111111] shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="cookie-modal-title"
                  className="text-lg font-semibold tracking-tight text-[#111111]"
                >
                  Cookie Preferences
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                  Manage how TIMO FIRST CLASS stores session and browsing
                  preferences on your device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close cookie preferences"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] text-[#525252] transition-colors hover:bg-[#f5f5f5] hover:text-[#111111]"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {/* Essential */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-4">
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    Essential Session &amp; Security
                  </p>
                  <p className="mt-0.5 text-xs text-[#6e6e6e]">
                    Required for PIN authentication, QR pass access, and booking
                    holds.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-medium text-[#fbbf24]">
                  Always On
                </span>
              </div>

              {/* Functional / Session Memory */}
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#e5e5e5] bg-white p-4 transition-colors hover:bg-[#fafafa]">
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    Page &amp; Section Memory
                  </p>
                  <p className="mt-0.5 text-xs text-[#6e6e6e]">
                    Remembers your exact page, active portal tab, and scroll
                    position across refreshes and logins.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.functional}
                  onClick={() =>
                    setPrefs((p) => ({ ...p, functional: !p.functional }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    prefs.functional ? "bg-[#111111]" : "bg-[#d4d4d4]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      prefs.functional ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>

              {/* Analytics & Offers */}
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#e5e5e5] bg-white p-4 transition-colors hover:bg-[#fafafa]">
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    Promotions &amp; Service Insights
                  </p>
                  <p className="mt-0.5 text-xs text-[#6e6e6e]">
                    Helps tailor studio offers and measure popular grooming
                    services.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.analytics}
                  onClick={() =>
                    setPrefs((p) => ({ ...p, analytics: !p.analytics }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    prefs.analytics ? "bg-[#111111]" : "bg-[#d4d4d4]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      prefs.analytics ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0f0f0] pt-4">
              <div className="flex items-center gap-3 text-xs text-[#6e6e6e]">
                <Link
                  href="/privacy"
                  onClick={() => setModalOpen(false)}
                  className="hover:text-[#111111] hover:underline"
                >
                  Privacy Policy
                </Link>
                <span>·</span>
                <Link
                  href="/terms"
                  onClick={() => setModalOpen(false)}
                  className="hover:text-[#111111] hover:underline"
                >
                  Terms &amp; Conditions
                </Link>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleEssentialOnly}
                  className="cursor-pointer rounded-full border border-[#e5e5e5] bg-white px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#f7f7f7]"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="cursor-pointer rounded-full bg-[#111111] px-5 py-2 text-xs font-medium text-white hover:bg-[#262626]"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
