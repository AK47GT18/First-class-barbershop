"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

export type AuthMode = "signin" | "signup";

export function openAuthModal(mode: AuthMode = "signup") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("noir:open-auth", { detail: { mode } })
  );
}

export function AuthModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ mode?: AuthMode }>;
      setMode(custom.detail?.mode ?? "signup");
      setSubmittedName(null);
      dialogRef.current?.showModal();
    };
    window.addEventListener("noir:open-auth", handler);
    return () => window.removeEventListener("noir:open-auth", handler);
  }, []);

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const username = String(data.get("username") ?? "Member").trim();
    setSubmittedName(username || "Member");
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="auth-modal-title"
      className="editorial-dialog w-full overflow-hidden rounded-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left Side-View Image Panel (Desktop) */}
        <div className="relative hidden min-h-[540px] overflow-hidden bg-[#111111] md:col-span-5 md:block">
          <Image
            src="/images/barber-portrait.webp"
            alt="Master barber at Noir & Blade"
            fill
            sizes="400px"
            className="object-cover transition-transform duration-700 hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-[#e58e1a]/20"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-8 text-white">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
              <span className="font-mono text-xs tracking-widest text-white/80 uppercase">
                Noir &amp; Blade
              </span>
            </div>
            <div className="space-y-2">
              <p className="text-xl font-medium leading-snug">
                Precision cuts, saved cut notes, and priority weekend chairs.
              </p>
              <p className="text-xs text-white/70">
                418 Mercer Street · Downtown NYC
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel (Wavy Header + Clean Underline Inputs) */}
        <div className="relative flex flex-col bg-white md:col-span-7">
          {/* Close Button */}
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close modal"
            className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md transition-colors hover:bg-black/40"
          >
            ✕
          </button>

          {/* Organic Wavy Black Header */}
          <div className="relative overflow-hidden bg-[#111111] px-8 pt-10 pb-14 text-white">
            <h1
              id="auth-modal-title"
              className="text-center text-2xl font-semibold tracking-tight"
            >
              {mode === "signin" ? "Sign In" : "Sign Up"}
            </h1>

            <svg
              viewBox="0 0 500 80"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="wave-drift absolute right-0 -bottom-1 left-0 h-12 w-[104%] text-white"
            >
              <path
                fill="currentColor"
                d="M0,32 C65,78 110,10 175,45 C235,76 285,8 355,44 C415,74 460,18 500,40 L500,80 L0,80 Z"
              />
            </svg>
          </div>

          {/* Form Body */}
          <div className="flex flex-1 flex-col justify-center px-8 pt-4 pb-8 sm:px-10">
            {submittedName ? (
              <div
                role="status"
                aria-live="polite"
                className="form-switch-anim flex flex-col items-center gap-4 py-8 text-center"
              >
                <span className="gold-pulse flex h-12 w-12 items-center justify-center rounded-full bg-[#e58e1a]/15 text-[#d97706]">
                  ✓
                </span>
                <h2 className="text-xl font-semibold text-[#111111]">
                  {mode === "signin"
                    ? `Welcome back, ${submittedName}.`
                    : `Welcome to Noir & Blade, ${submittedName}.`}
                </h2>
                <p className="max-w-xs text-sm text-[#6e6e6e]">
                  Your chair preferences and booking portal are now active.
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="mt-2 cursor-pointer rounded-lg bg-[#111111] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
                >
                  Continue Exploring
                </button>
              </div>
            ) : (
              <form
                key={mode}
                onSubmit={handleSubmit}
                noValidate
                className="form-switch-anim flex flex-col gap-5"
              >
                <h2 className="text-center text-xl font-semibold text-[#111111]">
                  {mode === "signin" ? "Welcome Back!" : "Hey, Welcome!"}
                </h2>

                {/* Name (Sign Up only, required) */}
                {mode === "signup" && (
                  <div className="relative flex items-center border-b border-[#d4d4d4] pb-2 focus-within:border-[#e58e1a]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                      className="mr-3 h-4 w-4 shrink-0 text-[#8c8c8c]"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
                    </svg>
                    <input
                      name="username"
                      type="text"
                      required
                      aria-label="Full Name"
                      autoComplete="name"
                      placeholder="Full Name *"
                      className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#9ca3af] focus:outline-none"
                    />
                  </div>
                )}

                {/* Phone Number (Required) */}
                <div className="relative flex items-center border-b border-[#d4d4d4] pb-2 focus-within:border-[#e58e1a]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                    className="mr-3 h-4 w-4 shrink-0 text-[#8c8c8c]"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <input
                    name={mode === "signin" ? "username" : "phone"}
                    type="tel"
                    required
                    aria-label="Phone Number"
                    autoComplete="tel"
                    placeholder="Phone Number *"
                    className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#9ca3af] focus:outline-none"
                  />
                </div>

                {/* Email (Optional on Sign Up) */}
                {mode === "signup" && (
                  <div className="relative flex items-center border-b border-[#d4d4d4] pb-2 focus-within:border-[#e58e1a]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                      className="mr-3 h-4 w-4 shrink-0 text-[#8c8c8c]"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    <input
                      name="email"
                      type="email"
                      aria-label="Email (Optional)"
                      autoComplete="email"
                      placeholder="Email (Optional)"
                      className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#9ca3af] focus:outline-none"
                    />
                  </div>
                )}

                {/* Password */}
                <div className="relative flex items-center border-b border-[#d4d4d4] pb-2 focus-within:border-[#e58e1a]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                    className="mr-3 h-4 w-4 shrink-0 text-[#8c8c8c]"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    aria-label="Password"
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    placeholder={
                      mode === "signin" ? "Password" : "Enter 8 digit Password"
                    }
                    className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#9ca3af] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="ml-2 cursor-pointer text-xs font-medium text-[#8c8c8c] hover:text-[#111111]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {/* Confirm Password (Sign Up) OR Remember Me (Sign In) */}
                {mode === "signup" ? (
                  <div className="relative flex items-center border-b border-[#d4d4d4] pb-2 focus-within:border-[#e58e1a]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                      className="mr-3 h-4 w-4 shrink-0 text-[#8c8c8c]"
                    >
                      <rect width="18" height="11" x="3" y="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <input
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      required
                      minLength={8}
                      aria-label="Confirm Password"
                      autoComplete="new-password"
                      placeholder="Confirm Password"
                      className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#9ca3af] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-pressed={showConfirm}
                      aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                      onClick={() => setShowConfirm((prev) => !prev)}
                      className="ml-2 cursor-pointer text-xs font-medium text-[#8c8c8c] hover:text-[#111111]"
                    >
                      {showConfirm ? "Hide" : "Show"}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-[#6e6e6e]">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        name="remember"
                        className="h-3.5 w-3.5 accent-[#e58e1a]"
                      />
                      <span>Remember me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className="cursor-pointer font-medium text-[#d97706] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-2 w-full cursor-pointer rounded-lg bg-[#111111] py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#262626] active:scale-[0.99]"
                >
                  {mode === "signin" ? "Log In" : "Create Account"}
                </button>

                <p className="text-center text-xs text-[#6e6e6e]">
                  {mode === "signin" ? (
                    <>
                      Don&apos;t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => setMode("signup")}
                        className="cursor-pointer font-semibold text-[#d97706] hover:underline"
                      >
                        Sign Up
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => setMode("signin")}
                        className="cursor-pointer font-semibold text-[#d97706] hover:underline"
                      >
                        Sign In
                      </button>
                    </>
                  )}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
