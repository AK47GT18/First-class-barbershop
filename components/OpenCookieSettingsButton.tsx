"use client";

export function OpenCookieSettingsButton({
  className = "",
  label = "Cookie Settings",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("timo:open-cookie-settings"))}
      className={`cursor-pointer ${className}`}
    >
      {label}
    </button>
  );
}
