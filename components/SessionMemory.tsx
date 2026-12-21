"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const COOKIE_PREFS_KEY = "timo_cookie_prefs";
const SESSION_STATE_KEY = "timo_last_session";
const SCROLL_PREFIX = "timo_scroll_";

export interface CookiePrefs {
  essential: true;
  functional: boolean;
  analytics: boolean;
  updatedAt?: string;
}

export function getCookiePrefs(): CookiePrefs {
  if (typeof window === "undefined") {
    return { essential: true, functional: true, analytics: false };
  }
  try {
    const raw = window.localStorage.getItem(COOKIE_PREFS_KEY);
    if (!raw) return { essential: true, functional: true, analytics: false };
    const parsed = JSON.parse(raw) as Partial<CookiePrefs>;
    return {
      essential: true,
      functional: parsed.functional ?? true,
      analytics: parsed.analytics ?? false,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return { essential: true, functional: true, analytics: false };
  }
}

export function saveCookiePrefs(prefs: CookiePrefs) {
  if (typeof window === "undefined") return;
  try {
    const payload: CookiePrefs = {
      essential: true,
      functional: prefs.functional,
      analytics: prefs.analytics,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(payload));
    document.cookie = `timo_cookie_consent=${encodeURIComponent(
      JSON.stringify({
        essential: true,
        functional: payload.functional,
        analytics: payload.analytics,
      })
    )}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore storage errors
  }
}

export function saveSessionBeforeAuth(fallbackPath = "/portal") {
  if (typeof window === "undefined") return;
  try {
    const current = window.location.pathname + window.location.hash;
    if (current && !current.startsWith("/signup")) {
      window.sessionStorage.setItem("timo_auth_return", current);
    } else {
      window.sessionStorage.setItem("timo_auth_return", fallbackPath);
    }
  } catch {
    // ignore
  }
}

export function getPostAuthRedirect(defaultPath = "/portal"): string {
  if (typeof window === "undefined") return defaultPath;
  try {
    const ret = window.sessionStorage.getItem("timo_auth_return");
    if (ret && !ret.startsWith("/signup")) {
      window.sessionStorage.removeItem("timo_auth_return");
      return ret;
    }
  } catch {
    // ignore
  }
  return defaultPath;
}

const EXCLUDED_PATHS = ["/400", "/403", "/404", "/500", "/maintenance"];

export function SessionMemory() {
  const pathname = usePathname();
  const restoredForPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || EXCLUDED_PATHS.includes(pathname)) return;

    const prefs = getCookiePrefs();
    const hash = window.location.hash || "";

    const saveCurrentPosition = () => {
      try {
        const state = {
          path: pathname,
          hash: window.location.hash || "",
          scrollY: Math.round(window.scrollY),
          timestamp: Date.now(),
        };
        window.sessionStorage.setItem(SESSION_STATE_KEY, JSON.stringify(state));
        window.sessionStorage.setItem(
          `${SCROLL_PREFIX}${pathname}`,
          String(state.scrollY)
        );
        if (prefs.functional) {
          window.localStorage.setItem(SESSION_STATE_KEY, JSON.stringify(state));
          window.localStorage.setItem(
            `${SCROLL_PREFIX}${pathname}`,
            String(state.scrollY)
          );
          document.cookie = `timo_last_page=${encodeURIComponent(
            pathname + state.hash
          )}; path=/; max-age=604800; SameSite=Lax`;
        }
      } catch {
        // ignore storage errors
      }
    };

    // Restore exact section or scroll position on refresh / return
    if (restoredForPath.current !== pathname) {
      restoredForPath.current = pathname;

      let targetScroll = 0;
      let targetHash = hash;

      try {
        const sessionScroll = window.sessionStorage.getItem(
          `${SCROLL_PREFIX}${pathname}`
        );
        const localScroll = prefs.functional
          ? window.localStorage.getItem(`${SCROLL_PREFIX}${pathname}`)
          : null;
        const rawScroll = sessionScroll ?? localScroll;
        if (rawScroll) {
          const parsed = Number(rawScroll);
          if (!Number.isNaN(parsed) && parsed > 0) targetScroll = parsed;
        }

        if (!targetHash) {
          const rawSession =
            window.sessionStorage.getItem(SESSION_STATE_KEY) ??
            (prefs.functional
              ? window.localStorage.getItem(SESSION_STATE_KEY)
              : null);
          if (rawSession) {
            const parsed = JSON.parse(rawSession) as {
              path?: string;
              hash?: string;
            };
            if (parsed.path === pathname && parsed.hash) {
              targetHash = parsed.hash;
            }
          }
        }
      } catch {
        // ignore
      }

      const restoreTimer = window.setTimeout(() => {
        if (targetHash && targetHash.startsWith("#")) {
          const el = document.getElementById(targetHash.slice(1));
          if (el) {
            el.scrollIntoView({ behavior: "auto", block: "start" });
            return;
          }
        }
        if (targetScroll > 0) {
          window.scrollTo({ top: targetScroll, behavior: "auto" });
        }
      }, 60);

      let debounceTimer: number | null = null;
      const onScroll = () => {
        if (debounceTimer) window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(saveCurrentPosition, 180);
      };

      const onHashChange = () => saveCurrentPosition();
      const onBeforeUnload = () => saveCurrentPosition();

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("hashchange", onHashChange);
      window.addEventListener("beforeunload", onBeforeUnload);

      return () => {
        window.clearTimeout(restoreTimer);
        if (debounceTimer) window.clearTimeout(debounceTimer);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("hashchange", onHashChange);
        window.removeEventListener("beforeunload", onBeforeUnload);
      };
    }
  }, [pathname]);

  return null;
}
