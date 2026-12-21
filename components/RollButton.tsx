import Link from "next/link";
import type { ReactNode } from "react";

interface RollButtonProps {
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  children: string;
  variant?: "primary" | "glass" | "outline" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
  showArrow?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
}

export function ArrowUpRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`arrow-turn shrink-0 ${className}`}
    >
      <path d="M4.5 11.5L11.5 4.5" />
      <path d="M5.5 4.5H11.5V10.5" />
    </svg>
  );
}

export function RollButton({
  href,
  onClick,
  type = "button",
  children,
  variant = "primary",
  size = "md",
  className = "",
  showArrow = true,
  disabled = false,
  icon,
}: RollButtonProps) {
  const pillColors = {
    primary: "bg-[#111111] text-white hover:bg-[#262626]",
    gold: "bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white hover:brightness-105",
    glass:
      "bg-white/15 text-white border border-white/25 backdrop-blur-md hover:bg-white/25",
    outline:
      "bg-[#f3f3f3] text-[#111111] border border-[#e5e5e5] hover:bg-[#e8e8e8]",
  }[variant];

  const circleColors = {
    primary: "bg-[#111111] text-white group-hover/btn:bg-[#e58e1a]",
    gold: "bg-[#e58e1a] text-white group-hover/btn:bg-[#c7740a]",
    glass:
      "bg-white/15 text-white border border-white/25 backdrop-blur-md group-hover/btn:bg-[#e58e1a] group-hover/btn:border-[#e58e1a]",
    outline:
      "bg-[#f3f3f3] text-[#111111] border border-[#e5e5e5] group-hover/btn:bg-[#e58e1a] group-hover/btn:text-white group-hover/btn:border-[#e58e1a]",
  }[variant];

  const pillSize = {
    sm: "px-4 py-2 text-xs font-medium",
    md: "px-5 py-2.5 text-sm font-medium",
    lg: "px-6 py-3 text-sm font-medium",
  }[size];

  const circleSize = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-11 w-11",
  }[size];

  const inner = (
    <>
      <span
        className={`inline-flex items-center justify-center rounded-full transition-all duration-200 ${pillColors} ${pillSize}`}
      >
        <span className="roll-track">
          <span>{children}</span>
          <span aria-hidden="true">{children}</span>
        </span>
      </span>
      {showArrow && (
        <span
          className={`inline-flex shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${circleColors} ${circleSize}`}
        >
          {icon ?? <ArrowUpRightIcon />}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`roll-group group/btn inline-flex items-center gap-1.5 ${className}`}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`roll-group group/btn inline-flex cursor-pointer items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {inner}
    </button>
  );
}
