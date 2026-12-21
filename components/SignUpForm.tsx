"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { MASTER_BARBERS, SERVICE_PACKAGES } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

type AuthMode =
  | "signup"
  | "signin"
  | "forgot-email"
  | "forgot-otp"
  | "forgot-reset";

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  otp?: string;
}

export function SignUpForm() {
  const searchParams = useSearchParams();
  const initialMode: AuthMode =
    searchParams.get("mode") === "signin" ? "signin" : "signup";
  const initialPkg = searchParams.get("package");

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(
    SERVICE_PACKAGES.some((p) => p.slug === initialPkg)
      ? String(initialPkg)
      : (SERVICE_PACKAGES[0]?.slug ?? "vip-cut")
  );
  const [selectedBarber, setSelectedBarber] = useState("any");
  const [resendSeconds, setResendSeconds] = useState(30);
  const [demoOtp, setDemoOtp] = useState("482910");
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [otpFocused, setOtpFocused] = useState(false);

  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [shakeFields, setShakeFields] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<{
    name: string;
    email: string;
    pkg: string;
    mode: AuthMode;
  } | null>(null);

  useEffect(() => {
    const paramMode = searchParams.get("mode") === "signin" ? "signin" : "signup";
    setMode(paramMode);
    setErrors({});
    setTouched({});
    setSubmitted(null);
  }, [searchParams]);

  useEffect(() => {
    if (mode !== "forgot-otp" || resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, resendSeconds]);

  const validateSingle = (
    field: keyof FieldErrors,
    nextValues = values,
    currentMode = mode
  ): string | undefined => {
    const val = nextValues[field].trim();
    if (field === "name" && currentMode === "signup") {
      if (val.length < 2) return "Please enter your full name.";
    }
    if (field === "phone" && currentMode === "signup") {
      if (!/^[+\d\s().-]{7,}$/.test(val)) {
        return "Enter a valid phone number (at least 7 digits).";
      }
    }
    if (
      field === "email" &&
      (currentMode === "signup" ||
        currentMode === "signin" ||
        currentMode === "forgot-email")
    ) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        return "Enter a valid email address.";
      }
    }
    if (
      field === "password" &&
      (currentMode === "signup" ||
        currentMode === "signin" ||
        currentMode === "forgot-reset")
    ) {
      if (nextValues.password.length < 8) {
        return "Password must be at least 8 characters.";
      }
    }
    if (
      field === "confirmPassword" &&
      (currentMode === "signup" || currentMode === "forgot-reset")
    ) {
      if (nextValues.confirmPassword !== nextValues.password) {
        return "Passwords do not match.";
      }
    }
    if (field === "otp" && currentMode === "forgot-otp") {
      if (!/^\d{6}$/.test(val)) {
        return "Enter the 6-digit verification code.";
      }
    }
    return undefined;
  };

  const triggerShake = (field: string) => {
    setShakeFields((prev) => ({ ...prev, [field]: (prev[field] ?? 0) + 1 }));
  };

  const handleChange = (field: keyof FieldErrors, value: string) => {
    const sanitized =
      field === "otp" ? value.replace(/\D/g, "").slice(0, 6) : value;
    const nextValues = { ...values, [field]: sanitized };
    setValues(nextValues);

    if (touched[field]) {
      const err = validateSingle(field, nextValues, mode);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
    if (field === "password" && touched.confirmPassword) {
      const confirmErr = validateSingle("confirmPassword", nextValues, mode);
      setErrors((prev) => ({ ...prev, confirmPassword: confirmErr }));
    }
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateSingle(field, values, mode);
    setErrors((prev) => ({ ...prev, [field]: err }));
    if (err) triggerShake(field);
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrors({});
    setTouched({});
    setShakeFields({});
    setCopiedOtp(false);
    setSubmitted(null);
    if (nextMode === "forgot-otp") {
      setResendSeconds(30);
      setValues((prev) => ({ ...prev, otp: "" }));
    }
    if (nextMode === "forgot-reset" || nextMode === "signin") {
      setValues((prev) => ({ ...prev, password: "", confirmPassword: "" }));
    }
  };

  const handleResendOtp = () => {
    if (resendSeconds > 0) return;
    const nextCode = String(Math.floor(100000 + Math.random() * 900000));
    setDemoOtp(nextCode);
    setResendSeconds(30);
    setCopiedOtp(false);
  };

  const handleCopyDemoOtp = async () => {
    try {
      await navigator.clipboard.writeText(demoOtp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    } catch {
      setCopiedOtp(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const fieldsByMode: Record<AuthMode, (keyof FieldErrors)[]> = {
      signin: ["email", "password"],
      signup: ["name", "phone", "email", "password", "confirmPassword"],
      "forgot-email": ["email"],
      "forgot-otp": ["otp"],
      "forgot-reset": ["password", "confirmPassword"],
    };

    const fieldsToCheck = fieldsByMode[mode];
    const nextErrors: FieldErrors = {};
    const nextTouched: Record<string, boolean> = {};
    let firstInvalidField: keyof FieldErrors | null = null;

    for (const f of fieldsToCheck) {
      nextTouched[f] = true;
      const err = validateSingle(f, values, mode);
      if (err) {
        nextErrors[f] = err;
        triggerShake(f);
        if (!firstInvalidField) firstInvalidField = f;
      }
    }

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    if (firstInvalidField) {
      document.getElementById(`auth-${firstInvalidField}`)?.focus();
      return;
    }

    if (mode === "forgot-email") {
      switchMode("forgot-otp");
      return;
    }

    if (mode === "forgot-otp") {
      switchMode("forgot-reset");
      return;
    }

    const pkgTitle =
      SERVICE_PACKAGES.find((p) => p.slug === selectedPackage)?.title ??
      "Signature Cut";

    setSubmitted({
      name: values.name.trim() || values.email.split("@")[0],
      email: values.email.trim(),
      pkg: pkgTitle,
      mode,
    });
  };

  const headerTitle: Record<AuthMode, string> = {
    signin: "Sign In",
    signup: "Sign Up",
    "forgot-email": "Reset Password",
    "forgot-otp": "Verify Code",
    "forgot-reset": "New Password",
  };

  const formHeading: Record<AuthMode, { title: string; subtitle: string }> = {
    signin: {
      title: "Welcome Back!",
      subtitle: "Sign in to manage your chairs and cut notes.",
    },
    signup: {
      title: "Hey, Welcome!",
      subtitle: "Create your profile to reserve a chair in seconds.",
    },
    "forgot-email": {
      title: "Forgot your password?",
      subtitle: "Enter your email and we’ll send a 6-digit verification code.",
    },
    "forgot-otp": {
      title: "Enter verification code",
      subtitle: `We sent a 6-digit code to ${values.email || "your email"}.`,
    },
    "forgot-reset": {
      title: "Create a new password",
      subtitle: "Choose a strong password of at least 8 characters.",
    },
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Organic Wavy Black Header */}
      <div className="relative overflow-hidden bg-[#111111] px-6 pt-10 pb-14 text-white md:px-10 md:pt-10 md:pb-14">
        <div className="mx-auto mb-4 flex max-w-lg items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-white"
          >
            ← Back to Home
          </Link>
          <span className="font-mono text-xs tracking-widest text-white/65 uppercase">
            TIMO FIRST CLASS
          </span>
        </div>
        <div className="mx-auto flex max-w-lg flex-col items-center text-center">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {headerTitle[mode]}
          </h1>
        </div>

        <svg
          viewBox="0 0 500 80"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="wave-drift absolute right-0 -bottom-1 left-0 h-11 w-[104%] text-white md:h-12"
        >
          <path
            fill="currentColor"
            d="M0,32 C65,78 110,10 175,45 C235,76 285,8 355,44 C415,74 460,18 500,40 L500,80 L0,80 Z"
          />
        </svg>
      </div>

      {/* Form Body */}
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 pt-2 pb-10 md:px-8 md:pb-6">
        {submitted ? (
          <div
            role="status"
            aria-live="polite"
            className="form-switch-anim flex flex-col items-center gap-5 rounded-3xl bg-[#f7f7f7] p-8 text-center md:p-10"
          >
            <span className="gold-pulse flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
              ✓
            </span>
            <h2 className="type-h3 text-[#111111]">
              {submitted.mode === "forgot-reset"
                ? "Password updated."
                : submitted.mode === "signin"
                  ? `Welcome back, ${submitted.name}.`
                  : `Welcome to TIMO FIRST CLASS, ${submitted.name}.`}
            </h2>
            <p className="text-sm leading-relaxed text-[#6e6e6e]">
              {submitted.mode === "forgot-reset" ? (
                "Your password has been reset. You can now sign in with your new credentials."
              ) : (
                <>
                  Your client portal for{" "}
                  <span className="font-mono text-[#111111]">
                    {submitted.email}
                  </span>{" "}
                  is ready
                  {submitted.mode === "signup" && (
                    <>
                      , with{" "}
                      <span className="font-medium text-[#111111]">
                        {submitted.pkg}
                      </span>{" "}
                      saved as your opening ritual
                    </>
                  )}
                  .
                </>
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <RollButton href="/portal" variant="primary" size="md">
                Open QR &amp; Points Portal
              </RollButton>
              <RollButton
                onClick={() =>
                  switchMode(
                    submitted.mode === "forgot-reset" ? "signin" : submitted.mode
                  )
                }
                variant="outline"
                size="md"
              >
                {submitted.mode === "forgot-reset"
                  ? "Proceed to Log In"
                  : "Back"}
              </RollButton>
            </div>
          </div>
        ) : (
          <form
            key={mode}
            onSubmit={handleSubmit}
            noValidate
            className="form-switch-anim flex flex-col gap-3.5"
          >
            <div className="space-y-0.5 text-center">
              <h2 className="text-xl font-semibold text-[#111111]">
                {formHeading[mode].title}
              </h2>
              <p className="text-xs text-[#6e6e6e]">
                {formHeading[mode].subtitle}
              </p>
            </div>

            {mode === "signup" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div
                  key={`name-${shakeFields.name ?? 0}`}
                  className={`flex flex-col gap-1.5 ${
                    shakeFields.name ? "input-shake" : ""
                  }`}
                >
                  <label
                    htmlFor="auth-name"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Full name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder="Marcus Sterling"
                    value={values.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "auth-name-err" : undefined}
                    className="field-input h-10 rounded-xl px-3.5 text-sm"
                  />
                  {errors.name && (
                    <p id="auth-name-err" className="text-xs text-[#dc2626]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div
                  key={`phone-${shakeFields.phone ?? 0}`}
                  className={`flex flex-col gap-1.5 ${
                    shakeFields.phone ? "input-shake" : ""
                  }`}
                >
                  <label
                    htmlFor="auth-phone"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Phone number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    enterKeyHint="next"
                    placeholder="+1 (212) 555-0148"
                    value={values.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    onBlur={() => handleBlur("phone")}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "auth-phone-err" : undefined
                    }
                    className="field-input h-10 rounded-xl px-3.5 text-sm"
                  />
                  {errors.phone && (
                    <p id="auth-phone-err" className="text-xs text-[#dc2626]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Email (Sign Up, Sign In, Forgot Email) */}
            {(mode === "signup" ||
              mode === "signin" ||
              mode === "forgot-email") && (
              <div
                key={`email-${shakeFields.email ?? 0}`}
                className={`flex flex-col gap-1.5 ${
                  shakeFields.email ? "input-shake" : ""
                }`}
              >
                <label
                  htmlFor="auth-email"
                  className="text-xs font-medium text-[#111111]"
                >
                  Email address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "auth-email-err" : undefined}
                  className="field-input h-10 rounded-xl px-3.5 text-sm"
                />
                {errors.email && (
                  <p id="auth-email-err" className="text-xs text-[#dc2626]">
                    {errors.email}
                  </p>
                )}
              </div>
            )}

            {/* OTP Verification Step (6 Visual Boxes + Single Accessible Input + Resend Countdown + Copy Helper) */}
            {mode === "forgot-otp" && (
              <div
                key={`otp-${shakeFields.otp ?? 0}`}
                className={`flex flex-col gap-3 ${
                  shakeFields.otp ? "input-shake" : ""
                }`}
              >
                {/* Copyable Verification Code Helper (simulates email code) */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e5e5] bg-[#f7f7f7] px-4 py-2.5 text-xs">
                  <span className="text-[#6e6e6e]">
                    Email code:{" "}
                    <strong className="font-mono tracking-wider text-[#111111]">
                      {demoOtp}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDemoOtp}
                    aria-live="polite"
                    className="cursor-pointer rounded-lg bg-[#111111] px-3 py-1 font-medium text-white transition-colors hover:bg-[#262626]"
                  >
                    {copiedOtp ? "Copied ✓" : "Copy code"}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label
                    htmlFor="auth-otp"
                    className="text-xs font-medium text-[#111111]"
                  >
                    6-Digit Verification Code <span aria-hidden="true">*</span>
                  </label>
                  <button
                    type="button"
                    disabled={resendSeconds > 0}
                    onClick={handleResendOtp}
                    className="cursor-pointer font-mono text-xs font-medium text-[#e58e1a] hover:underline disabled:cursor-not-allowed disabled:text-[#8c8c8c] disabled:no-underline"
                  >
                    {resendSeconds > 0
                      ? `Resend in ${resendSeconds}s`
                      : "Resend code"}
                  </button>
                </div>

                {/* 6 Visual Boxes backed by 1 single accessible OTP input */}
                <div className="relative">
                  <input
                    id="auth-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="\d{6}"
                    required
                    enterKeyHint="done"
                    value={values.otp}
                    onChange={(e) => handleChange("otp", e.target.value)}
                    onFocus={() => setOtpFocused(true)}
                    onBlur={() => {
                      setOtpFocused(false);
                      handleBlur("otp");
                    }}
                    aria-invalid={Boolean(errors.otp)}
                    aria-describedby={
                      errors.otp ? "auth-otp-err" : "auth-otp-hint"
                    }
                    className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                  />

                  <div
                    aria-hidden="true"
                    className="grid grid-cols-6 gap-2 sm:gap-3"
                  >
                    {Array.from({ length: 6 }).map((_, idx) => {
                      const char = values.otp[idx] ?? "";
                      const isActive =
                        otpFocused &&
                        (idx === values.otp.length ||
                          (values.otp.length === 6 && idx === 5));
                      return (
                        <div
                          key={idx}
                          className={`flex h-13 items-center justify-center rounded-xl border font-mono text-xl font-semibold transition-all duration-150 ${
                            errors.otp
                              ? "border-[#dc2626] bg-[#fef2f2] text-[#dc2626]"
                              : isActive
                                ? "border-[#e58e1a] bg-white text-[#111111] ring-2 ring-[#e58e1a]/25"
                                : char
                                  ? "border-[#111111] bg-white text-[#111111]"
                                  : "border-transparent bg-[#ebebeb] text-[#8c8c8c]"
                          }`}
                        >
                          {char}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {errors.otp ? (
                  <p id="auth-otp-err" className="text-xs text-[#dc2626]">
                    {errors.otp}
                  </p>
                ) : (
                  <p id="auth-otp-hint" className="text-xs text-[#6e6e6e]">
                    Paste or type the 6-digit code sent to your email.
                  </p>
                )}
              </div>
            )}

            {/* Password & Confirm Password */}
            {(mode === "signup" ||
              mode === "signin" ||
              mode === "forgot-reset") && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div
                  key={`password-${shakeFields.password ?? 0}`}
                  className={`flex flex-col gap-1.5 ${
                    mode === "signin" ? "sm:col-span-2" : ""
                  } ${shakeFields.password ? "input-shake" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="text-xs font-medium text-[#111111]"
                    >
                      {mode === "forgot-reset" ? "New password" : "Password"}{" "}
                      <span aria-hidden="true">*</span>
                    </label>
                    <button
                      type="button"
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="cursor-pointer font-mono text-xs text-[#6e6e6e] hover:text-[#111111]"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    enterKeyHint="next"
                    placeholder="Minimum 8 characters"
                    value={values.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    onBlur={() => handleBlur("password")}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "auth-password-err" : undefined
                    }
                    className="field-input h-10 rounded-xl px-3.5 text-sm"
                  />
                  {errors.password && (
                    <p
                      id="auth-password-err"
                      className="text-xs text-[#dc2626]"
                    >
                      {errors.password}
                    </p>
                  )}
                </div>

                {(mode === "signup" || mode === "forgot-reset") && (
                  <div
                    key={`confirmPassword-${shakeFields.confirmPassword ?? 0}`}
                    className={`flex flex-col gap-1.5 ${
                      shakeFields.confirmPassword ? "input-shake" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="auth-confirmPassword"
                        className="text-xs font-medium text-[#111111]"
                      >
                        {mode === "forgot-reset"
                          ? "Confirm new password"
                          : "Confirm password"}{" "}
                        <span aria-hidden="true">*</span>
                      </label>
                      <button
                        type="button"
                        aria-pressed={showConfirm}
                        onClick={() => setShowConfirm((prev) => !prev)}
                        className="cursor-pointer font-mono text-xs text-[#6e6e6e] hover:text-[#111111]"
                      >
                        {showConfirm ? "Hide" : "Show"}
                      </button>
                    </div>
                    <input
                      id="auth-confirmPassword"
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      enterKeyHint="done"
                      placeholder="Repeat password"
                      value={values.confirmPassword}
                      onChange={(e) =>
                        handleChange("confirmPassword", e.target.value)
                      }
                      onBlur={() => handleBlur("confirmPassword")}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword ? "auth-confirm-err" : undefined
                      }
                      className="field-input h-10 rounded-xl px-3.5 text-sm"
                    />
                    {errors.confirmPassword && (
                      <p
                        id="auth-confirm-err"
                        className="text-xs text-[#dc2626]"
                      >
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {mode === "signup" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-package"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Preferred ritual
                  </label>
                  <select
                    id="auth-package"
                    name="package"
                    value={selectedPackage}
                    onChange={(e) => setSelectedPackage(e.target.value)}
                    className="field-input h-10 rounded-xl px-3.5 text-sm"
                  >
                    {SERVICE_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.slug}>
                        {pkg.title} ({pkg.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-barber"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Preferred barber
                  </label>
                  <select
                    id="auth-barber"
                    name="barber"
                    value={selectedBarber}
                    onChange={(e) => setSelectedBarber(e.target.value)}
                    className="field-input h-10 rounded-xl px-3.5 text-sm"
                  >
                    <option value="any">First Available Master</option>
                    {MASTER_BARBERS.map((barber) => (
                      <option key={barber.id} value={barber.id}>
                        {barber.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {mode === "signin" && (
              <div className="flex items-center justify-between text-xs text-[#6e6e6e]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="remember"
                    className="h-3.5 w-3.5 accent-[#111111]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot-email")}
                  className="cursor-pointer font-medium text-[#e58e1a] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              className="mt-1 w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#262626] active:scale-[0.99]"
            >
              {mode === "signin" && "Log In"}
              {mode === "signup" && "Create Account & Reserve"}
              {mode === "forgot-email" && "Send Verification Code"}
              {mode === "forgot-otp" && "Verify Code"}
              {mode === "forgot-reset" && "Reset Password"}
            </button>

            <p className="text-center text-xs text-[#6e6e6e]">
              {mode === "signin" && (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("signup")}
                    className="cursor-pointer font-semibold text-[#e58e1a] hover:underline"
                  >
                    Sign Up
                  </button>
                </>
              )}
              {mode === "signup" && (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("signin")}
                    className="cursor-pointer font-semibold text-[#e58e1a] hover:underline"
                  >
                    Log In
                  </button>
                </>
              )}
              {(mode === "forgot-email" ||
                mode === "forgot-otp" ||
                mode === "forgot-reset") && (
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="cursor-pointer font-semibold text-[#111111] hover:underline"
                >
                  ← Back to Log In
                </button>
              )}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
