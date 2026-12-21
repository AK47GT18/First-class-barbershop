"use client";

import { useEffect } from "react";
import { BellIcon, CheckCircleIcon, CloseIcon } from "./PortalIcons";

export interface TopRightToastItem {
  id: string;
  title: string;
  message: string;
  tone?: "default" | "gold" | "warning";
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

interface TopRightToastStackProps {
  toasts: TopRightToastItem[];
  onDismiss: (id: string) => void;
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: TopRightToastItem;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const isGold = toast.tone === "gold";
  const isWarning = toast.tone === "warning";

  return (
    <div
      role="status"
      aria-live="polite"
      className="celebrate-pop pointer-events-auto w-full max-w-sm overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white p-3.5 shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
            isWarning
              ? "bg-[#fef2f2] text-[#dc2626]"
              : isGold
                ? "bg-[#fffbeb] text-[#d97706]"
                : "bg-[#111111] text-[#fbbf24]"
          }`}
        >
          {isGold ? (
            <BellIcon className="h-4 w-4" />
          ) : (
            <CheckCircleIcon className="h-4 w-4" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-[#111111]">
              {toast.title}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-md p-0.5 text-[#8c8c8c] hover:text-[#111111]"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#525252]">
            {toast.message}
          </p>

          {(toast.actionLabel || toast.secondaryLabel) && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#d97706]"
                >
                  {toast.actionLabel}
                </button>
              )}
              {toast.secondaryLabel && toast.onSecondary && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onSecondary?.();
                    onDismiss(toast.id);
                  }}
                  className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1 text-[11px] font-medium text-[#525252] hover:border-[#111111] hover:text-[#111111]"
                >
                  {toast.secondaryLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TopRightToastStack({
  toasts,
  onDismiss,
}: TopRightToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
