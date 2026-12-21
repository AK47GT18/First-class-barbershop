"use client";

import { useState, type FormEvent } from "react";
import { MASTER_BARBERS, SERVICE_PACKAGES } from "@/lib/barbershop-data";
import { RollButton } from "./RollButton";

interface ContactErrors {
  name?: string;
  email?: string;
  phone?: string;
  package?: string;
  date?: string;
}

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    package: "",
    date: "",
    barber: "any",
    message: "",
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<ContactErrors>({});
  const [shakeFields, setShakeFields] = useState<Record<string, number>>({});

  const validateSingle = (
    field: keyof ContactErrors,
    nextValues = values
  ): string | undefined => {
    const val = nextValues[field].trim();
    if (field === "name" && val.length < 2) {
      return "Please enter your full name.";
    }
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      return "Enter a valid email address.";
    }
    if (field === "phone" && !/^[+\d\s().-]{7,}$/.test(val)) {
      return "Enter a valid phone number.";
    }
    if (field === "package" && !val) {
      return "Please select a package.";
    }
    if (field === "date" && !val) {
      return "Please pick a preferred date.";
    }
    return undefined;
  };

  const triggerShake = (field: string) => {
    setShakeFields((prev) => ({ ...prev, [field]: (prev[field] ?? 0) + 1 }));
  };

  const handleChange = (field: keyof typeof values, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (touched[field] && field in ({ name: 1, email: 1, phone: 1, package: 1, date: 1 })) {
      const err = validateSingle(field as keyof ContactErrors, nextValues);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleBlur = (field: keyof ContactErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateSingle(field, values);
    setErrors((prev) => ({ ...prev, [field]: err }));
    if (err) triggerShake(field);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fieldsToCheck: (keyof ContactErrors)[] = [
      "name",
      "email",
      "phone",
      "package",
      "date",
    ];
    const nextErrors: ContactErrors = {};
    const nextTouched: Record<string, boolean> = {};
    let firstInvalid: keyof ContactErrors | null = null;

    for (const f of fieldsToCheck) {
      nextTouched[f] = true;
      const err = validateSingle(f, values);
      if (err) {
        nextErrors[f] = err;
        triggerShake(f);
        if (!firstInvalid) firstInvalid = f;
      }
    }

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    if (firstInvalid) {
      const el = document.getElementById(`contact-${firstInvalid}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }

    setSent(true);
  };

  if (sent) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="form-switch-anim flex h-full flex-col justify-center gap-5 rounded-3xl bg-[#f7f7f7] p-8 md:p-10"
      >
        <div className="flex items-center gap-2.5">
          <span className="gold-pulse h-2.5 w-2.5 rounded-full bg-[#e58e1a]" />
          <span className="font-mono text-xs tracking-wider text-[#525252] uppercase">
            Request Confirmed
          </span>
        </div>
        <h2 className="type-h3 text-[#111111]">
          We’ll confirm your chair within 24 hours.
        </h2>
        <p className="text-sm leading-relaxed text-[#6e6e6e]">
          Our studio concierge has received your preferred date and package
          details.
        </p>
        <div className="pt-2">
          <RollButton onClick={() => setSent(false)} variant="primary" size="md">
            Send Another Request
          </RollButton>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-3xl bg-[#f7f7f7] p-6 md:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          key={`name-${shakeFields.name ?? 0}`}
          className={`flex flex-col gap-1.5 ${
            shakeFields.name ? "input-shake" : ""
          }`}
        >
          <label
            htmlFor="contact-name"
            className="text-xs font-medium text-[#111111]"
          >
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Your full name"
            value={values.name}
            onChange={(e) => handleChange("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-err" : undefined}
            className="field-input h-11 rounded-xl px-4 text-sm"
          />
          {errors.name && (
            <p id="contact-name-err" className="text-xs text-[#dc2626]">
              {errors.name}
            </p>
          )}
        </div>

        <div
          key={`email-${shakeFields.email ?? 0}`}
          className={`flex flex-col gap-1.5 ${
            shakeFields.email ? "input-shake" : ""
          }`}
        >
          <label
            htmlFor="contact-email"
            className="text-xs font-medium text-[#111111]"
          >
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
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
            aria-describedby={errors.email ? "contact-email-err" : undefined}
            className="field-input h-11 rounded-xl px-4 text-sm"
          />
          {errors.email && (
            <p id="contact-email-err" className="text-xs text-[#dc2626]">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          key={`phone-${shakeFields.phone ?? 0}`}
          className={`flex flex-col gap-1.5 ${
            shakeFields.phone ? "input-shake" : ""
          }`}
        >
          <label
            htmlFor="contact-phone"
            className="text-xs font-medium text-[#111111]"
          >
            Phone Number <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            enterKeyHint="next"
            placeholder="+1 (212) 555-0194"
            value={values.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            onBlur={() => handleBlur("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "contact-phone-err" : undefined}
            className="field-input h-11 rounded-xl px-4 text-sm"
          />
          {errors.phone && (
            <p id="contact-phone-err" className="text-xs text-[#dc2626]">
              {errors.phone}
            </p>
          )}
        </div>

        <div
          key={`package-${shakeFields.package ?? 0}`}
          className={`flex flex-col gap-1.5 ${
            shakeFields.package ? "input-shake" : ""
          }`}
        >
          <label
            htmlFor="contact-package"
            className="text-xs font-medium text-[#111111]"
          >
            Select Your Package <span aria-hidden="true">*</span>
          </label>
          <select
            id="contact-package"
            name="package"
            required
            value={values.package}
            onChange={(e) => handleChange("package", e.target.value)}
            onBlur={() => handleBlur("package")}
            aria-invalid={Boolean(errors.package)}
            aria-describedby={errors.package ? "contact-package-err" : undefined}
            className="field-input h-11 rounded-xl px-4 text-sm"
          >
            <option value="" disabled>
              Choose your ritual...
            </option>
            {SERVICE_PACKAGES.map((pkg) => (
              <option key={pkg.id} value={pkg.slug}>
                {pkg.title} ({pkg.price})
              </option>
            ))}
          </select>
          {errors.package && (
            <p id="contact-package-err" className="text-xs text-[#dc2626]">
              {errors.package}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          key={`date-${shakeFields.date ?? 0}`}
          className={`flex flex-col gap-1.5 ${
            shakeFields.date ? "input-shake" : ""
          }`}
        >
          <label
            htmlFor="contact-date"
            className="text-xs font-medium text-[#111111]"
          >
            Preferred Date <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-date"
            name="date"
            type="date"
            required
            value={values.date}
            onChange={(e) => handleChange("date", e.target.value)}
            onBlur={() => handleBlur("date")}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? "contact-date-err" : undefined}
            className="field-input h-11 rounded-xl px-4 text-sm"
          />
          {errors.date && (
            <p id="contact-date-err" className="text-xs text-[#dc2626]">
              {errors.date}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-barber"
            className="text-xs font-medium text-[#111111]"
          >
            Preferred Barber
          </label>
          <select
            id="contact-barber"
            name="barber"
            value={values.barber}
            onChange={(e) => handleChange("barber", e.target.value)}
            className="field-input h-11 rounded-xl px-4 text-sm"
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

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="contact-message"
          className="text-xs font-medium text-[#111111]"
        >
          Message / Special Requests
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          placeholder="Anything else we should know?"
          value={values.message}
          onChange={(e) => handleChange("message", e.target.value)}
          className="field-input rounded-xl p-4 text-sm"
        />
      </div>

      <div className="pt-1">
        <RollButton type="submit" variant="primary" size="lg">
          Reserve Your Chair
        </RollButton>
      </div>
    </form>
  );
}
