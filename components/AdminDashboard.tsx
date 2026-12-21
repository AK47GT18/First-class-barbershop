"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  INITIAL_AUDIT_LOG,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_FEEDBACK,
  INITIAL_PROMOTIONS,
  INITIAL_RULES,
  INITIAL_SERVICES,
  INITIAL_STAFF,
  INITIAL_STOCK,
  type AdminBooking,
  type AdminCustomer,
  type AdminExpense,
  type AdminPromotion,
  type AdminService,
  type AdminStaff,
  type AdminStockItem,
  type AuditEntry,
  type BusinessRules,
} from "@/lib/admin-data";

type SectionId =
  | "dashboard"
  | "bookings"
  | "customers"
  | "staff"
  | "services"
  | "promotions"
  | "finance"
  | "audit";

const NAV_ITEMS: { id: SectionId; label: string; icon: string }[] = [
  { id: "dashboard", label: "Overview", icon: "⌂" },
  { id: "bookings", label: "Bookings", icon: "◷" },
  { id: "customers", label: "Customers & QR", icon: "◎" },
  { id: "staff", label: "Staff & 5%", icon: "◈" },
  { id: "services", label: "Services & Rules", icon: "☰" },
  { id: "promotions", label: "Promotions", icon: "✦" },
  { id: "finance", label: "Expenses & Stock", icon: "▤" },
  { id: "audit", label: "Audit Log", icon: "⛨" },
];

const ACTIVITY_BARS = [
  { day: "Dec 1", h: 42, active: false },
  { day: "Dec 3", h: 28, active: false },
  { day: "Dec 5", h: 64, active: false },
  { day: "Dec 7", h: 46, active: false },
  { day: "Dec 9", h: 72, active: false },
  { day: "Dec 11", h: 52, active: false },
  { day: "Dec 13", h: 44, active: false },
  { day: "Dec 15", h: 58, active: false },
  { day: "Dec 17", h: 68, active: true },
  { day: "Dec 19", h: 48, active: false },
  { day: "Dec 21", h: 55, active: false },
  { day: "Dec 23", h: 40, active: false },
  { day: "Dec 25", h: 76, active: false },
  { day: "Dec 27", h: 62, active: false },
  { day: "Dec 29", h: 44, active: false },
  { day: "Dec 31", h: 82, active: false },
];

const SCHEDULE_ROWS = [
  {
    barber: "Marcus Vance",
    meta: "4 chairs · 68%",
    pill: "Noir Full Ritual · Chisomo B.",
    time: "10:30 – 12:00",
    left: "26%",
    width: "34%",
    initials: ["MV", "CB"],
  },
  {
    barber: "Julian Kane",
    meta: "3 chairs · 45%",
    pill: "Executive Skin Fade",
    time: "11:30 – 12:20",
    left: "36%",
    width: "30%",
    initials: ["JK", "YC"],
  },
  {
    barber: "Elias Moreau",
    meta: "2 chairs · 20%",
    pill: "Straight Razor Ritual",
    time: "13:00 – 13:40",
    left: "44%",
    width: "26%",
    initials: ["EM", "KP"],
  },
  {
    barber: "Tadala Gondwe",
    meta: "Walk-in Desk · 60%",
    pill: "QR Card Issuance & Check-in",
    time: "09:00 – 17:00",
    left: "60%",
    width: "32%",
    initials: ["TG", "PN"],
  },
];

function formatMwk(amount: number) {
  return `MWK ${amount.toLocaleString("en-US")}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AdminDashboard() {
  const [section, setSection] = useState<SectionId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [services, setServices] = useState<AdminService[]>(INITIAL_SERVICES);
  const [customers, setCustomers] = useState<AdminCustomer[]>(INITIAL_CUSTOMERS);
  const [staff, setStaff] = useState<AdminStaff[]>(INITIAL_STAFF);
  const [bookings, setBookings] = useState<AdminBooking[]>(INITIAL_BOOKINGS);
  const [expenses, setExpenses] = useState<AdminExpense[]>(INITIAL_EXPENSES);
  const [stock, setStock] = useState<AdminStockItem[]>(INITIAL_STOCK);
  const [promotions, setPromotions] =
    useState<AdminPromotion[]>(INITIAL_PROMOTIONS);
  const [feedback] = useState(INITIAL_FEEDBACK);
  const [rules, setRules] = useState<BusinessRules>(INITIAL_RULES);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(INITIAL_AUDIT_LOG);

  const [bookingFilter, setBookingFilter] = useState<string>("All");
  const [feedbackFilter, setFeedbackFilter] = useState<number>(0);

  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newExpenseCat, setNewExpenseCat] = useState("Supplies & Blades");
  const [newExpenseNote, setNewExpenseNote] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState("");
  const [newPromoTitle, setNewPromoTitle] = useState("");
  const [newPromoAudience, setNewPromoAudience] = useState<
    "All Customers" | "Inactive 30+ Days"
  >("Inactive 30+ Days");
  const [newPromoDiscount, setNewPromoDiscount] = useState("20% OFF");

  const appendAudit = (action: string, record: string) => {
    setAuditLog((prev) => [
      {
        id: `au-${Date.now()}`,
        timestamp: "Just now",
        user: "Marcus Vance (Admin)",
        action,
        record,
      },
      ...prev,
    ]);
  };

  const totalMonthSales = staff.reduce((acc, s) => acc + s.monthSalesMwk, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amountMwk, 0);
  const netMonthResult = totalMonthSales - totalExpenses;
  const totalVisits = services.reduce((acc, s) => acc + s.soldCount, 0);
  const totalCommissionOwed = staff
    .filter((s) => !s.commissionPaid)
    .reduce(
      (acc, s) =>
        acc + Math.round((s.monthSalesMwk * rules.commissionPercent) / 100),
      0
    );
  const lowStockCount = stock.filter(
    (item) => item.quantity <= item.reorderLevel
  ).length;

  const handleExportCsv = () => {
    const rows = [
      ["Staff", "Role", "Active", "Month Sales (MWK)", "5% Commission (MWK)", "Paid"],
      ...staff.map((s) => [
        s.name,
        s.role,
        s.active ? "Yes" : "No",
        String(s.monthSalesMwk),
        String(Math.round((s.monthSalesMwk * rules.commissionPercent) / 100)),
        s.commissionPaid ? "Paid" : "Unpaid",
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `first-class-barbershop-${section}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    appendAudit("REPORT_EXPORTED", `Exported CSV for ${section} view`);
  };

  const toggleService = (id: string) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = !s.active;
        appendAudit(
          "SERVICE_TOGGLED",
          `${s.name} set to ${next ? "Active" : "Inactive"}`
        );
        return { ...s, active: next };
      })
    );
  };

  const handleAddService = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(newServicePrice);
    if (!newServiceName.trim() || !price || price <= 0) return;
    const item: AdminService = {
      id: `s-${Date.now()}`,
      name: newServiceName.trim(),
      category: "Cuts & Styling",
      priceMwk: price,
      durationMin: 45,
      active: true,
      soldCount: 0,
    };
    setServices((prev) => [item, ...prev]);
    appendAudit("SERVICE_ADDED", `${item.name} (${formatMwk(item.priceMwk)})`);
    setNewServiceName("");
    setNewServicePrice("");
  };

  const adjustCustomerPoints = (id: string, delta: number) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextPts = Math.max(0, c.points + delta);
        appendAudit(
          "POINTS_ADJUSTED",
          `${c.name} (${c.code}): ${delta > 0 ? `+${delta}` : delta} pts → ${nextPts} pts`
        );
        return { ...c, points: nextPts };
      })
    );
  };

  const issueReplacementCard = (id: string) => {
    const newCode = `FCB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        appendAudit(
          "CARD_REPLACED",
          `${c.name}: old code ${c.code} deactivated → ${newCode}`
        );
        return { ...c, code: newCode, cardType: "Physical Card" };
      })
    );
  };

  const toggleStaffActive = (id: string) => {
    setStaff((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = !s.active;
        appendAudit(
          "STAFF_STATUS_CHANGED",
          `${s.name} ${next ? "reactivated" : "deactivated (history preserved)"}`
        );
        return { ...s, active: next };
      })
    );
  };

  const markCommissionPaid = (id: string) => {
    setStaff((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        appendAudit(
          "COMMISSION_PAID",
          `Marked ${s.name}'s ${rules.commissionPercent}% commission as paid`
        );
        return { ...s, commissionPaid: true };
      })
    );
  };

  const updateBookingStatus = (id: string, status: AdminBooking["status"]) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        appendAudit(
          "BOOKING_UPDATED",
          `${b.id.toUpperCase()} (${b.customer}) → ${status}`
        );
        return { ...b, status };
      })
    );
  };

  const handleAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(newExpenseAmount);
    if (!newExpenseNote.trim() || !amt || amt <= 0) return;
    const exp: AdminExpense = {
      id: `ex-${Date.now()}`,
      category: newExpenseCat,
      note: newExpenseNote.trim(),
      amountMwk: amt,
      date: "Today",
    };
    setExpenses((prev) => [exp, ...prev]);
    appendAudit("EXPENSE_RECORDED", `${exp.category}: ${formatMwk(exp.amountMwk)}`);
    setNewExpenseNote("");
    setNewExpenseAmount("");
  };

  const adjustStock = (id: string, delta: number) => {
    setStock((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(0, item.quantity + delta);
        appendAudit(
          "STOCK_ADJUSTED",
          `${item.name}: ${item.quantity} → ${nextQty} ${item.unit}`
        );
        return { ...item, quantity: nextQty };
      })
    );
  };

  const handleAddPromo = (e: FormEvent) => {
    e.preventDefault();
    if (!newPromoTitle.trim()) return;
    const promo: AdminPromotion = {
      id: `pr-${Date.now()}`,
      title: newPromoTitle.trim(),
      audience: newPromoAudience,
      channel: "Portal & Email",
      discount: newPromoDiscount.trim() || "Special Offer",
      dates: "Active Now",
      active: true,
    };
    setPromotions((prev) => [promo, ...prev]);
    appendAudit(
      "PROMOTION_PUBLISHED",
      `"${promo.title}" sent via Portal & Email to ${promo.audience}`
    );
    setNewPromoTitle("");
  };

  const q = searchQuery.trim().toLowerCase();
  const currentLabel =
    NAV_ITEMS.find((i) => i.id === section)?.label ?? "Overview";

  return (
    <div className="flex min-h-[100svh] w-full bg-[#fafafa] text-[#111111]">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar (1-to-1 Tasker clean light panel) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col justify-between border-r border-[#eaeaea] bg-[#f7f7f7] p-4 transition-transform duration-300 lg:sticky lg:top-0 lg:h-[100svh] lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-5 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center justify-between px-1 pt-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-xs font-bold text-white">
                FC
              </span>
              <span className="text-sm font-semibold tracking-tight text-[#111111]">
                First Class
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-[#6e6e6e] hover:text-[#111111] lg:hidden"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>

          {/* Nav Links */}
          <nav aria-label="Admin sections" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-all ${
                    active
                      ? "border border-[#e5e5e5] bg-white font-semibold text-[#111111] shadow-2xs"
                      : "font-medium text-[#6e6e6e] hover:bg-white/60 hover:text-[#111111]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-4 text-center text-xs opacity-80">
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                  {item.id === "finance" && lowStockCount > 0 && (
                    <span className="rounded-full bg-[#111111] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {lowStockCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Card + User Profile (1-to-1 Tasker) */}
        <div className="space-y-3 pt-4">
          <div className="rounded-2xl border border-[#e5e5e5] bg-white p-3.5 text-center shadow-2xs">
            <p className="text-xs font-semibold text-[#111111]">
              PayChangu Live
            </p>
            <p className="mt-1 text-[11px] leading-snug text-[#6e6e6e]">
              1,000 MWK = 1 Point · 5% referral active
            </p>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              <Link
                href="/portal"
                className="rounded-xl border border-[#e5e5e5] py-1.5 text-[10px] font-medium text-[#111111] hover:bg-[#f7f7f7]"
              >
                Customer
              </Link>
              <Link
                href="/barber"
                className="rounded-xl border border-[#e5e5e5] py-1.5 text-[10px] font-medium text-[#111111] hover:bg-[#f7f7f7]"
              >
                Barber
              </Link>
            </div>
            <Link
              href="/"
              className="mt-2 block w-full rounded-xl bg-[#111111] py-2 text-[11px] font-medium text-white transition-colors hover:bg-[#262626]"
            >
              Public Website
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-semibold text-white">
                MV
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#111111]">
                  Marcus Vance
                </p>
                <p className="truncate text-[10px] text-[#6e6e6e]">
                  Shop Admin
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main White Workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Top Breadcrumb + Search Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaeaea] bg-white px-4 py-3 md:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e5e5e5] bg-[#f7f7f7] text-[#111111] lg:hidden"
            >
              ☰
            </button>
            <p className="text-xs text-[#8c8c8c]">
              Workspace <span className="mx-1">/</span> First Class{" "}
              <span className="mx-1">/</span>{" "}
              <span className="font-medium text-[#111111]">{currentLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bookings, customers..."
                aria-label="Search admin records"
                className="h-9 w-56 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs text-[#111111] placeholder:text-[#8c8c8c] focus:border-[#111111] focus:bg-white focus:outline-none md:w-64"
              />
            </div>
            <button
              type="button"
              onClick={() => setSection("audit")}
              aria-label="Audit notifications"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-xs text-[#111111] hover:bg-[#f7f7f7]"
            >
              🔔
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#e58e1a]" />
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-semibold text-white">
              MV
            </span>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="border-b border-[#eaeaea] bg-white px-4 py-2.5 sm:hidden">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bookings, customers..."
            aria-label="Search admin records mobile"
            className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs text-[#111111] placeholder:text-[#8c8c8c] focus:border-[#111111] focus:outline-none"
          />
        </div>

        {/* Workspace Content */}
        <div className="flex-1 space-y-5 p-4 md:p-7">
          {/* Greeting + Date + Primary Black Button */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs text-[#6e6e6e]">Good morning, Marcus</p>
              <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-[#111111] md:text-[28px]">
                {section === "dashboard"
                  ? "Here’s your shop overview"
                  : currentLabel}
              </h1>
              <p className="text-xs text-[#6e6e6e]">
                Stay on top of bookings, loyalty points, and barber commissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2 text-xs font-medium text-[#111111]">
                Dec 1 – Dec 20, 2026
              </span>
              <button
                type="button"
                onClick={handleExportCsv}
                className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#262626]"
              >
                + Export Report
              </button>
            </div>
          </div>

          {/* ================= 1. DASHBOARD OVERVIEW (1-to-1 Tasker) ================= */}
          {section === "dashboard" && (
            <>
              {/* Row 1: 4 Monochrome KPI Cards with Mini Tick Bars */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Total Revenue",
                    value: formatMwk(totalMonthSales),
                    trend: "↑ 32%",
                    sub: "vs last month",
                    bars: [12, 16, 10, 18, 14, 22, 18, 24, 20, 26, 22, 28],
                  },
                  {
                    label: "Total Visits",
                    value: totalVisits.toLocaleString(),
                    trend: "↑ 24%",
                    sub: "vs last month",
                    bars: [10, 14, 18, 12, 20, 16, 22, 18, 24, 20, 26, 22],
                  },
                  {
                    label: "Paid Bookings",
                    value: `${bookings.filter((b) => b.status === "Confirmed" || b.status === "Completed").length}`,
                    trend: "↑ 8%",
                    sub: "vs last month",
                    bars: [14, 12, 16, 18, 14, 16, 20, 18, 22, 16, 20, 24],
                  },
                  {
                    label: "Commission Owed",
                    value: formatMwk(totalCommissionOwed),
                    trend: "↓ 5%",
                    sub: "5% referral rate",
                    bars: [22, 18, 20, 16, 18, 14, 16, 12, 14, 10, 12, 10],
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#525252]">
                        {kpi.label}
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#e5e5e5] text-[10px] text-[#111111]">
                        ✓
                      </span>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-2xl font-semibold tracking-tight text-[#111111]">
                          {kpi.value}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#6e6e6e]">
                          <span className="font-semibold text-[#111111]">
                            {kpi.trend}
                          </span>{" "}
                          {kpi.sub}
                        </p>
                      </div>

                      {/* Mini vertical barcode sparkline */}
                      <div
                        aria-hidden="true"
                        className="flex h-7 items-end gap-[2.5px]"
                      >
                        {kpi.bars.map((h, i) => (
                          <span
                            key={i}
                            style={{ height: `${h}px` }}
                            className={`w-[2px] rounded-full ${
                              i >= 9 ? "bg-[#111111]" : "bg-[#d4d4d4]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Row 2: Shop Activity (Bar + Line Combo) & Visits by Status (Donut) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Shop Activity
                      </h2>
                      <p className="text-xs text-[#6e6e6e]">
                        Completed visits and new bookings over time.
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#525252]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#111111]" />
                        Completed
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#b3b3b3]" />
                        Booked
                      </span>
                    </div>
                  </div>

                  {/* Bar + Line Combo Visual */}
                  <div className="relative flex h-52 items-end justify-between gap-1.5 pt-8 sm:gap-2.5">
                    {/* Floating Callout Tooltip */}
                    <div className="pointer-events-none absolute top-2 left-1/2 z-10 -translate-x-1/2 rounded-xl border border-[#e5e5e5] bg-white px-3 py-2 text-[11px] shadow-sm">
                      <p className="font-semibold text-[#111111]">
                        Dec 17, 2026
                      </p>
                      <p className="text-[#525252]">
                        ● Completed <strong className="text-[#111111]">28</strong>{" "}
                        · ○ Booked <strong className="text-[#111111]">18</strong>
                      </p>
                    </div>

                    {ACTIVITY_BARS.map((bar) => (
                      <div
                        key={bar.day}
                        className="flex flex-1 flex-col items-center gap-2"
                      >
                        <div className="flex h-36 w-full items-end justify-center">
                          <div
                            style={{ height: `${bar.h}%` }}
                            className={`w-full max-w-[18px] rounded-t-md transition-colors ${
                              bar.active
                                ? "bg-[#111111]"
                                : "bg-[#e5e5e5] hover:bg-[#a3a3a3]"
                            }`}
                          />
                        </div>
                        <span className="hidden text-[10px] text-[#8c8c8c] sm:block">
                          {bar.day.replace("Dec ", "")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Donut Chart: Visits by Status */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-4">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111111]">
                      Visits by Status
                    </h2>
                    <p className="text-xs text-[#6e6e6e]">
                      Overview of all chair bookings &amp; check-ins.
                    </p>
                  </div>

                  <div className="my-4 flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
                    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                      <svg
                        viewBox="0 0 120 120"
                        className="h-full w-full -rotate-90"
                        aria-label="Visits by status donut"
                      >
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#e5e5e5"
                          strokeWidth="16"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#111111"
                          strokeWidth="16"
                          strokeDasharray="110 264"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#6e6e6e"
                          strokeWidth="16"
                          strokeDasharray="70 264"
                          strokeDashoffset="-110"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#a3a3a3"
                          strokeWidth="16"
                          strokeDasharray="45 264"
                          strokeDashoffset="-180"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <p className="font-mono text-xl font-semibold text-[#111111]">
                          48
                        </p>
                        <p className="text-[10px] text-[#6e6e6e]">Today</p>
                      </div>
                    </div>

                    <div className="w-full space-y-2 text-xs">
                      {[
                        { label: "Confirmed", count: 18, pct: "37%", dot: "bg-[#111111]" },
                        { label: "In Chair", count: 14, pct: "29%", dot: "bg-[#6e6e6e]" },
                        { label: "Completed", count: 8, pct: "17%", dot: "bg-[#a3a3a3]" },
                        { label: "Pending", count: 8, pct: "17%", dot: "bg-[#e5e5e5]" },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2 text-[#525252]">
                            <span className={`h-2 w-2 rounded-full ${row.dot}`} />
                            {row.label}
                          </span>
                          <span className="font-mono text-[#111111]">
                            {row.count}{" "}
                            <span className="text-[#8c8c8c]">{row.pct}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Barber Chair Timeline + Upcoming Bookings & Recent Activity */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Chair Timeline (Scrollable on small screens) */}
                <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Barber Chair Timeline
                      </h2>
                      <p className="text-xs text-[#6e6e6e]">
                        Track active chairs, walk-ins, and PayChangu slots.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection("bookings")}
                      className="cursor-pointer rounded-lg border border-[#e5e5e5] px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#f7f7f7]"
                    >
                      View all
                    </button>
                  </div>

                  <div className="overflow-x-auto pb-2">
                    <div className="min-w-[540px] space-y-3">
                      <div className="grid grid-cols-12 border-b border-[#f0f0f0] pb-2 text-[11px] text-[#8c8c8c]">
                        <span className="col-span-4">Barber / Station</span>
                        <span className="col-span-2 text-center">09:00</span>
                        <span className="col-span-2 text-center">11:00</span>
                        <span className="col-span-2 text-center">13:00</span>
                        <span className="col-span-2 text-center">15:00</span>
                      </div>

                      {SCHEDULE_ROWS.map((row) => (
                        <div
                          key={row.barber}
                          className="grid grid-cols-12 items-center gap-2 py-1.5"
                        >
                          <div className="col-span-4 flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f2f2] font-mono text-[10px] font-semibold text-[#111111]">
                              {getInitials(row.barber)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#111111]">
                                {row.barber}
                              </p>
                              <p className="text-[11px] text-[#8c8c8c]">
                                {row.meta}
                              </p>
                            </div>
                          </div>

                          <div className="relative col-span-8 h-9 rounded-xl bg-[#fafafa]">
                            <div
                              style={{ left: row.left, width: row.width }}
                              className="absolute top-1 bottom-1 flex items-center gap-2 rounded-lg border border-[#e5e5e5] bg-white px-2 shadow-2xs"
                            >
                              <div className="flex -space-x-1.5">
                                {row.initials.map((ini) => (
                                  <span
                                    key={ini}
                                    className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] font-mono text-[8px] text-white ring-2 ring-white"
                                  >
                                    {ini}
                                  </span>
                                ))}
                              </div>
                              <span className="truncate text-[11px] font-medium text-[#111111]">
                                {row.pill}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Stack: Upcoming Bookings + Recent Audit Activity */}
                <div className="flex flex-col gap-4 lg:col-span-4">
                  <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Upcoming Bookings
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection("bookings")}
                        className="cursor-pointer text-xs font-medium text-[#6e6e6e] hover:text-[#111111]"
                      >
                        View all
                      </button>
                    </div>
                    <div className="space-y-3">
                      {bookings.slice(0, 3).map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#111111]">
                              {b.service}
                            </p>
                            <p className="text-[11px] text-[#8c8c8c]">
                              {b.customer} · {b.slot}
                            </p>
                          </div>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                            {getInitials(b.barber)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Recent Activity
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection("audit")}
                        className="cursor-pointer text-xs font-medium text-[#6e6e6e] hover:text-[#111111]"
                      >
                        View all
                      </button>
                    </div>
                    <div className="space-y-3">
                      {auditLog.slice(0, 2).map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#111111]">
                              {entry.user}
                            </p>
                            <p className="truncate text-[11px] text-[#6e6e6e]">
                              {entry.record}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-[#8c8c8c]">
                            {entry.timestamp.split("·").pop()?.trim()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= 2. BOOKINGS & PAYCHANGU ================= */}
          {section === "bookings" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    "All",
                    "Confirmed",
                    "Pending (15m)",
                    "Completed",
                    "Cancelled",
                  ].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingFilter(st)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium ${
                        bookingFilter === st
                          ? "bg-[#111111] text-white"
                          : "bg-[#f2f2f2] text-[#525252]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#6e6e6e]">
                  PayChangu verified · Free cancel up to{" "}
                  {rules.freeCancelHours}h before slot
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                    <tr>
                      <th className="py-3 font-medium">Customer</th>
                      <th className="py-3 font-medium">Barber</th>
                      <th className="py-3 font-medium">Service</th>
                      <th className="py-3 font-medium">Slot</th>
                      <th className="py-3 font-medium">Amount</th>
                      <th className="py-3 font-medium">PayChangu Ref (Fee)</th>
                      <th className="py-3 font-medium">Status</th>
                      <th className="py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {bookings
                      .filter(
                        (b) =>
                          (bookingFilter === "All" ||
                            b.status === bookingFilter) &&
                          (!q ||
                            b.customer.toLowerCase().includes(q) ||
                            b.paychanguRef.toLowerCase().includes(q))
                      )
                      .map((b) => (
                        <tr key={b.id} className="hover:bg-[#fafafa]">
                          <td className="py-3.5 font-medium text-[#111111]">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                                {getInitials(b.customer)}
                              </span>
                              {b.customer}
                            </div>
                          </td>
                          <td className="py-3.5 text-[#525252]">{b.barber}</td>
                          <td className="py-3.5 text-[#525252]">{b.service}</td>
                          <td className="py-3.5 font-mono text-[#6e6e6e]">
                            {b.slot}
                          </td>
                          <td className="py-3.5 font-mono font-medium text-[#111111]">
                            {formatMwk(b.amountMwk)}
                          </td>
                          <td className="py-3.5 font-mono text-[#6e6e6e]">
                            {b.paychanguRef} ({formatMwk(b.paychanguFeeMwk)})
                          </td>
                          <td className="py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                b.status === "Confirmed" ||
                                b.status === "Completed"
                                  ? "bg-[#111111] text-white"
                                  : "bg-[#efefef] text-[#525252]"
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(b.id, "Completed")
                                }
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#111111] hover:text-white"
                              >
                                Complete
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(b.id, "No-Show")
                                }
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#111111] hover:text-white"
                              >
                                No-Show
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= 3. CUSTOMERS & QR CARDS ================= */}
          {section === "customers" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div>
                <h2 className="text-sm font-semibold text-[#111111]">
                  Registered Customers &amp; Physical QR Cards
                </h2>
                <p className="text-xs text-[#6e6e6e]">
                  One phone number per account · 12-month inactivity expiry
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                    <tr>
                      <th className="py-3 font-medium">Code</th>
                      <th className="py-3 font-medium">Customer</th>
                      <th className="py-3 font-medium">Phone</th>
                      <th className="py-3 font-medium">Card Type</th>
                      <th className="py-3 font-medium">Points</th>
                      <th className="py-3 font-medium">Last Visit</th>
                      <th className="py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {customers
                      .filter(
                        (c) =>
                          !q ||
                          c.name.toLowerCase().includes(q) ||
                          c.code.toLowerCase().includes(q) ||
                          c.phone.includes(q)
                      )
                      .map((c) => (
                        <tr key={c.id} className="hover:bg-[#fafafa]">
                          <td className="py-3.5 font-mono font-medium text-[#111111]">
                            {c.code}
                          </td>
                          <td className="py-3.5">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                                {getInitials(c.name)}
                              </span>
                              <div>
                                <p className="font-medium text-[#111111]">
                                  {c.name}
                                </p>
                                {c.referringBarber && (
                                  <p className="text-[11px] text-[#6e6e6e]">
                                    Ref: {c.referringBarber}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 font-mono text-[#525252]">
                            {c.phone}
                          </td>
                          <td className="py-3.5 text-[#525252]">{c.cardType}</td>
                          <td className="py-3.5 font-mono font-semibold text-[#111111]">
                            {c.points} pts
                          </td>
                          <td className="py-3.5">
                            <span className="text-[#525252]">
                              {c.lastVisit}
                            </span>
                            {c.inactiveDays >= 30 && (
                              <span className="ml-2 rounded-full bg-[#e58e1a]/15 px-2 py-0.5 text-[10px] font-semibold text-[#c7740a]">
                                30d+ Inactive
                              </span>
                            )}
                          </td>
                          <td className="py-3.5">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => adjustCustomerPoints(c.id, 5)}
                                className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#262626]"
                              >
                                +5 pts
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustCustomerPoints(c.id, -50)}
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#f2f2f2]"
                              >
                                Redeem 50
                              </button>
                              <button
                                type="button"
                                onClick={() => issueReplacementCard(c.id)}
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#f2f2f2]"
                              >
                                Replace Card
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= 4. STAFF & COMMISSION ================= */}
          {section === "staff" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div>
                <h2 className="text-sm font-semibold text-[#111111]">
                  Barbers, Staff Accounts &amp; {rules.commissionPercent}%
                  Referral Commission
                </h2>
                <p className="text-xs text-[#6e6e6e]">
                  Deactivating staff blocks sign-in while preserving all sales
                  and commission history.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                    <tr>
                      <th className="py-3 font-medium">Staff Member</th>
                      <th className="py-3 font-medium">Role</th>
                      <th className="py-3 font-medium">Referred</th>
                      <th className="py-3 font-medium">Month Sales</th>
                      <th className="py-3 font-medium">
                        {rules.commissionPercent}% Commission
                      </th>
                      <th className="py-3 font-medium">Status</th>
                      <th className="py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {staff.map((s) => {
                      const comm = Math.round(
                        (s.monthSalesMwk * rules.commissionPercent) / 100
                      );
                      return (
                        <tr key={s.id} className="hover:bg-[#fafafa]">
                          <td className="py-3.5 font-medium text-[#111111]">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                                {getInitials(s.name)}
                              </span>
                              {s.name}
                            </div>
                          </td>
                          <td className="py-3.5 text-[#525252]">{s.role}</td>
                          <td className="py-3.5 font-mono text-[#525252]">
                            {s.referredCustomers}
                          </td>
                          <td className="py-3.5 font-mono text-[#111111]">
                            {formatMwk(s.monthSalesMwk)}
                          </td>
                          <td className="py-3.5 font-mono font-semibold text-[#111111]">
                            {formatMwk(comm)}
                          </td>
                          <td className="py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                s.active
                                  ? "bg-[#111111] text-white"
                                  : "bg-[#efefef] text-[#6e6e6e]"
                              }`}
                            >
                              {s.active ? "Active" : "Deactivated"}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                disabled={s.commissionPaid}
                                onClick={() => markCommissionPaid(s.id)}
                                className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {s.commissionPaid ? "Paid ✓" : "Mark Paid"}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleStaffActive(s.id)}
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#f2f2f2]"
                              >
                                {s.active ? "Deactivate" : "Activate"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= 5. SERVICES, REWARDS & RULES ================= */}
          {section === "services" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-7">
                <h2 className="text-sm font-semibold text-[#111111]">
                  Active Services (MWK)
                </h2>
                <form
                  onSubmit={handleAddService}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    type="text"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    placeholder="New service name"
                    className="h-9 flex-1 rounded-xl bg-[#ebebeb] px-3 text-xs focus:outline-none"
                  />
                  <input
                    type="number"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                    placeholder="Price (MWK)"
                    className="h-9 w-32 rounded-xl bg-[#ebebeb] px-3 text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-medium text-white"
                  >
                    + Add Service
                  </button>
                </form>

                <div className="divide-y divide-[#f2f2f2]">
                  {services.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#111111]">{s.name}</p>
                        <p className="text-[#6e6e6e]">
                          {s.durationMin} min · {s.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-[#111111]">
                          {formatMwk(s.priceMwk)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleService(s.id)}
                          className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium ${
                            s.active
                              ? "bg-[#111111] text-white"
                              : "bg-[#efefef] text-[#6e6e6e]"
                          }`}
                        >
                          {s.active ? "Active" : "Off"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-5">
                <div>
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Business Rules Settings (No Code Needed)
                  </h2>
                  <p className="text-xs text-[#6e6e6e]">
                    Changes apply to future transactions only.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  {[
                    { key: "mwkPerPoint", label: "MWK per 1 Loyalty Point" },
                    { key: "rewardCostPoints", label: "Points for 50% Reward" },
                    {
                      key: "referralPoints",
                      label: "Friend Registration Bonus (pts)",
                    },
                    { key: "feedbackPoints", label: "Feedback Bonus (pts)" },
                    { key: "commissionPercent", label: "Barber Commission (%)" },
                    { key: "expiryMonths", label: "Points Expiry (Months)" },
                    {
                      key: "freeCancelHours",
                      label: "Free Cancel Window (Hours)",
                    },
                  ].map((field) => {
                    const k = field.key as keyof BusinessRules;
                    return (
                      <div
                        key={field.key}
                        className="flex items-center justify-between gap-4 border-b border-[#f2f2f2] pb-2.5"
                      >
                        <label
                          htmlFor={`rule-${field.key}`}
                          className="text-[#525252]"
                        >
                          {field.label}
                        </label>
                        <input
                          id={`rule-${field.key}`}
                          type="number"
                          value={rules[k]}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            setRules((prev) => ({ ...prev, [k]: val }));
                          }}
                          className="h-8 w-24 rounded-lg bg-[#ebebeb] px-2.5 text-right font-mono font-semibold text-[#111111]"
                        />
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    appendAudit(
                      "RULES_UPDATED",
                      `Updated rules: ${rules.mwkPerPoint} MWK/pt, ${rules.commissionPercent}% commission`
                    )
                  }
                  className="w-full cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-medium text-white hover:bg-[#262626]"
                >
                  Save Rules Settings
                </button>
              </div>
            </div>
          )}

          {/* ================= 6. PROMOTIONS & FEEDBACK ================= */}
          {section === "promotions" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-6">
                <div>
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Promotions (Portal &amp; Email Only — Never SMS)
                  </h2>
                  <p className="text-xs text-[#6e6e6e]">
                    Active promotions also publish automatically to the public
                    website.
                  </p>
                </div>

                <form onSubmit={handleAddPromo} className="space-y-2.5">
                  <input
                    type="text"
                    value={newPromoTitle}
                    onChange={(e) => setNewPromoTitle(e.target.value)}
                    placeholder="Promotion title..."
                    className="h-9 w-full rounded-xl bg-[#ebebeb] px-3 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={newPromoAudience}
                      onChange={(e) =>
                        setNewPromoAudience(
                          e.target.value as
                            | "All Customers"
                            | "Inactive 30+ Days"
                        )
                      }
                      className="h-9 flex-1 rounded-xl bg-[#ebebeb] px-3 text-xs"
                    >
                      <option value="Inactive 30+ Days">
                        Inactive 30+ Days
                      </option>
                      <option value="All Customers">All Customers</option>
                    </select>
                    <input
                      type="text"
                      value={newPromoDiscount}
                      onChange={(e) => setNewPromoDiscount(e.target.value)}
                      placeholder="Offer (e.g. 20% OFF)"
                      className="h-9 w-32 rounded-xl bg-[#ebebeb] px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-medium text-white"
                    >
                      Publish
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5 pt-2">
                  {promotions.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-[#ececec] bg-[#f7f7f7] p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#111111]">
                          {p.title}
                        </p>
                        <p className="text-[#6e6e6e]">
                          {p.audience} · {p.channel} · {p.dates}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-white">
                        {p.discount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Customer Feedback (+{rules.feedbackPoints} pts per visit)
                  </h2>
                  <select
                    value={feedbackFilter}
                    onChange={(e) => setFeedbackFilter(Number(e.target.value))}
                    aria-label="Filter feedback by rating"
                    className="h-8 rounded-lg bg-[#ebebeb] px-2.5 text-xs"
                  >
                    <option value={0}>All Ratings</option>
                    <option value={5}>5 Stars Only</option>
                    <option value={4}>4 Stars</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {feedback
                    .filter(
                      (f) => feedbackFilter === 0 || f.rating === feedbackFilter
                    )
                    .map((f) => (
                      <div
                        key={f.id}
                        className="rounded-xl border border-[#ececec] bg-[#f7f7f7] p-4 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="tracking-widest text-[#e58e1a]">
                            {"★".repeat(f.rating)}
                          </span>
                          <span className="text-[#6e6e6e]">
                            {f.barber} · {f.date}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[#111111]">
                          “{f.comment}”
                        </p>
                        <p className="mt-1.5 font-medium text-[#6e6e6e]">
                          — {f.customer}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= 7. EXPENSES & STOCK ================= */}
          {section === "finance" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-6">
                <h2 className="text-sm font-semibold text-[#111111]">
                  Expenses (Net:{" "}
                  <span className="font-mono">{formatMwk(netMonthResult)}</span>)
                </h2>

                <form onSubmit={handleAddExpense} className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={newExpenseCat}
                      onChange={(e) => setNewExpenseCat(e.target.value)}
                      className="h-9 rounded-xl bg-[#ebebeb] px-3 text-xs"
                    >
                      <option>Supplies &amp; Blades</option>
                      <option>Utilities</option>
                      <option>Rent</option>
                      <option>Maintenance</option>
                    </select>
                    <input
                      type="number"
                      value={newExpenseAmount}
                      onChange={(e) => setNewExpenseAmount(e.target.value)}
                      placeholder="Amount (MWK)"
                      className="h-9 w-36 rounded-xl bg-[#ebebeb] px-3 text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newExpenseNote}
                      onChange={(e) => setNewExpenseNote(e.target.value)}
                      placeholder="Expense note..."
                      className="h-9 flex-1 rounded-xl bg-[#ebebeb] px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-medium text-white"
                    >
                      + Record
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-[#f2f2f2]">
                  {expenses.map((ex) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between py-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#111111]">
                          {ex.category}
                        </p>
                        <p className="text-[#6e6e6e]">
                          {ex.note} · {ex.date}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#111111]">
                        {formatMwk(ex.amountMwk)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-6">
                <h2 className="text-sm font-semibold text-[#111111]">
                  Stock &amp; Low-Stock Warnings
                </h2>

                <div className="divide-y divide-[#f2f2f2]">
                  {stock.map((item) => {
                    const isLow = item.quantity <= item.reorderLevel;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#111111]">
                            {item.name}
                          </p>
                          <p className="text-[#6e6e6e]">
                            Reorder at {item.reorderLevel} {item.unit}
                            {isLow && (
                              <span className="ml-2 rounded-full bg-[#e58e1a]/15 px-2 py-0.5 text-[10px] font-semibold text-[#c7740a]">
                                Low Stock
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustStock(item.id, -1)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#e5e5e5] font-mono hover:bg-[#f2f2f2]"
                          >
                            -
                          </button>
                          <span className="w-16 text-center font-mono font-semibold text-[#111111]">
                            {item.quantity} {item.unit}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustStock(item.id, 1)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#111111] font-mono text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= 8. IMMUTABLE AUDIT LOG ================= */}
          {section === "audit" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div>
                <h2 className="text-sm font-semibold text-[#111111]">
                  Immutable Audit Log (SEC-03 / SEC-05)
                </h2>
                <p className="text-xs text-[#6e6e6e]">
                  Append-only record of check-ins, sales, redemptions, points
                  adjustments, and settings changes. Entries cannot be edited or
                  deleted.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                    <tr>
                      <th className="py-3 font-medium">Timestamp</th>
                      <th className="py-3 font-medium">User</th>
                      <th className="py-3 font-medium">Action</th>
                      <th className="py-3 font-medium">Record Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {auditLog
                      .filter(
                        (a) =>
                          !q ||
                          a.user.toLowerCase().includes(q) ||
                          a.action.toLowerCase().includes(q) ||
                          a.record.toLowerCase().includes(q)
                      )
                      .map((entry) => (
                        <tr key={entry.id} className="hover:bg-[#fafafa]">
                          <td className="py-3.5 font-mono text-[#6e6e6e]">
                            {entry.timestamp}
                          </td>
                          <td className="py-3.5 font-medium text-[#111111]">
                            {entry.user}
                          </td>
                          <td className="py-3.5">
                            <span className="rounded-md bg-[#111111] px-2 py-0.5 font-mono text-[10px] text-white">
                              {entry.action}
                            </span>
                          </td>
                          <td className="py-3.5 text-[#525252]">
                            {entry.record}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
