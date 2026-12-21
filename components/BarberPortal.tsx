"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  MASTER_BARBERS,
  SERVICE_PACKAGES,
  SITE_INFO,
} from "@/lib/barbershop-data";
import {
  TopRightToastStack,
  type TopRightToastItem,
} from "./TopRightToast";
import {
  BarChartIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  ScanIcon,
  ScissorsIcon,
  ShieldLockIcon,
  UserPlusIcon,
  WalletIcon,
} from "./PortalIcons";

const CUT_RETENTION_DAYS = 30;

type BarberTab =
  | "counter"
  | "stats"
  | "portfolio"
  | "walkin"
  | "schedule"
  | "commission";

interface CustomerPastCut {
  title: string;
  service: string;
  date: string;
  daysAgo: number;
  image: string;
}

interface ChairCutHistoryEntry {
  id: string;
  customer: string;
  title: string;
  service: string;
  amountMwk: number;
  daysAgo: number;
  image: string;
}

interface CheckedInCustomer {
  code: string;
  name: string;
  phone: string;
  points: number;
  paidBookingService?: string;
  recentCuts: CustomerPastCut[];
}

interface SaleReceipt {
  customerName: string;
  customerCode: string;
  services: string[];
  originalMwk: number;
  discountMwk: number;
  finalMwk: number;
  pointsEarned: number;
  pointsSpent: number;
  commissionEarnedMwk: number;
  paymentMethod: "Cash" | "Mobile Money" | "Card";
}

const KNOWN_CUSTOMERS: CheckedInCustomer[] = [
  {
    code: "FCB-8F92A1",
    name: "Chisomo Banda",
    phone: "+265999412801",
    points: 65,
    paidBookingService: "VIP Cut",
    recentCuts: [
      {
        title: "High Taper & Razor Lineup",
        service: "VIP Cut",
        date: "19 days ago",
        daysAgo: 19,
        image: "/images/timo/striped-high-fade.webp",
      },
      {
        title: "Sharp Beard Lineup",
        service: "Cut and Wash",
        date: "26 days ago",
        daysAgo: 26,
        image: "/images/timo/clean-beard-lineup.webp",
      },
      {
        title: "Expired Classic Trim",
        service: "Basic Cut",
        date: "37 days ago",
        daysAgo: 37,
        image: "/images/timo/afro-taper.webp",
      },
    ],
  },
  {
    code: "FCB-3D19C4",
    name: "Kondwani Phiri",
    phone: "+265888204119",
    points: 42,
    recentCuts: [
      {
        title: "Signature Wave Reshape",
        service: "VIP Cut",
        date: "10 days ago",
        daysAgo: 10,
        image: "/images/timo/wave-transform.webp",
      },
    ],
  },
  {
    code: "FCB-7A44E0",
    name: "Thabo Mwale",
    phone: "+265991773540",
    points: 110,
    recentCuts: [
      {
        title: "Sponged Twist + Drop Fade",
        service: "VIP Cut",
        date: "12 days ago",
        daysAgo: 12,
        image: "/images/timo/vip-twist.webp",
      },
    ],
  },
];

const BARBER_CHAIR_CUT_HISTORY: ChairCutHistoryEntry[] = [
  {
    id: "bh-1",
    customer: "Chisomo Banda",
    title: "High Taper & Razor Lineup",
    service: "VIP Cut",
    amountMwk: 5000,
    daysAgo: 0,
    image: "/images/timo/striped-high-fade.webp",
  },
  {
    id: "bh-2",
    customer: "Thabo Mwale",
    title: "Sponged Twist + Drop Fade",
    service: "VIP Cut",
    amountMwk: 5000,
    daysAgo: 5,
    image: "/images/timo/vip-twist.webp",
  },
  {
    id: "bh-3",
    customer: "Yamikani Chirwa",
    title: "Signature Wave Reshape",
    service: "Cut and Wash",
    amountMwk: 5000,
    daysAgo: 14,
    image: "/images/timo/wave-transform.webp",
  },
  {
    id: "bh-4",
    customer: "Dalitso Kamanga",
    title: "Sharp Beard Lineup",
    service: "Basic Cut",
    amountMwk: 3000,
    daysAgo: 28,
    image: "/images/timo/clean-beard-lineup.webp",
  },
  {
    id: "bh-5",
    customer: "Pemphero Nkhoma",
    title: "Low Skin Fade (Expired >30d)",
    service: "VIP Cut",
    amountMwk: 5000,
    daysAgo: 35,
    image: "/images/timo/afro-taper.webp",
  },
];

const BARBER_WEEKLY_ANALYTICS = [
  { day: "Mon", cuts: 14, grossMwk: 62000, commMwk: 1850, scans: 14 },
  { day: "Tue", cuts: 17, grossMwk: 79000, commMwk: 2350, scans: 16 },
  { day: "Wed", cuts: 12, grossMwk: 54000, commMwk: 1600, scans: 12 },
  { day: "Thu", cuts: 19, grossMwk: 88000, commMwk: 2650, scans: 18 },
  { day: "Fri", cuts: 24, grossMwk: 116000, commMwk: 3400, scans: 23 },
  { day: "Sat", cuts: 29, grossMwk: 142000, commMwk: 4250, scans: 28 },
  { day: "Today", cuts: 13, grossMwk: 64000, commMwk: 1950, scans: 13 },
];

const BARBER_CUT_MIX = [
  { name: "VIP Cut", count: 52, revenueMwk: 260000, pct: 41 },
  { name: "Basic Cut", count: 36, revenueMwk: 108000, pct: 28 },
  { name: "Cut and Wash", count: 19, revenueMwk: 95000, pct: 15 },
  { name: "Kids Cut", count: 11, revenueMwk: 22000, pct: 9 },
  { name: "Facial & Conditioning", count: 10, revenueMwk: 75000, pct: 7 },
];

const RECENT_SCANS_LOG = [
  {
    id: "sc-1",
    customer: "Chisomo Banda",
    code: "FCB-8F92A1",
    method: "Camera QR Scan",
    cutShown: "High Taper & Razor Lineup",
    time: "09:14 AM",
  },
  {
    id: "sc-2",
    customer: "Thabo Mwale",
    code: "FCB-7A44E0",
    method: "Physical Card Scan",
    cutShown: "Sponged Twist + Drop Fade",
    time: "10:08 AM",
  },
  {
    id: "sc-3",
    customer: "Kondwani Phiri",
    code: "FCB-3D19C4",
    method: "Phone Search Lookup",
    cutShown: "Signature Wave Reshape",
    time: "11:42 AM",
  },
];

const MY_TODAY_BOOKINGS = [
  {
    id: "mb1",
    time: "10:30",
    customer: "Chisomo Banda",
    service: "VIP Cut",
    paid: "Online Paid (MWK 5,000)",
    status: "Checked In",
  },
  {
    id: "mb2",
    time: "12:00",
    customer: "Yamikani Chirwa",
    service: "Cut and Wash",
    paid: "Online Paid (MWK 5,000)",
    status: "Upcoming",
  },
  {
    id: "mb3",
    time: "15:00",
    customer: "Pemphero Nkhoma",
    service: "Facial Treatment",
    paid: "Online Paid (MWK 10,000)",
    status: "Upcoming",
  },
];

const MY_COMMISSION_SALES = [
  {
    id: "cs1",
    customer: "Chisomo Banda",
    service: "VIP Cut",
    paidMwk: 5000,
    commMwk: 250,
    time: "Today · 09:20",
  },
  {
    id: "cs2",
    customer: "Thabo Mwale",
    service: "Facial Treatment + Cut",
    paidMwk: 15000,
    commMwk: 750,
    time: "Today · 10:15",
  },
  {
    id: "cs3",
    customer: "Dalitso Kamanga",
    service: "Cut and Wash",
    paidMwk: 5000,
    commMwk: 250,
    time: "Yesterday · 16:40",
  },
];

function parseMwk(price: string) {
  return Number(price.replace(/[^\d]/g, "")) || 3000;
}

export function BarberPortal() {
  const router = useRouter();
  const [tab, setTab] = useState<BarberTab>("counter");
  const [tabRestored, setTabRestored] = useState(false);

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem("timo_barber_tab");
      window.localStorage.removeItem("timo_barber_tab");
      window.sessionStorage.removeItem("timo_auth_return");
    } catch {
      // ignore
    }
    router.push("/signup?mode=signin");
  };

  useEffect(() => {
    try {
      const valid: BarberTab[] = [
        "counter",
        "stats",
        "portfolio",
        "walkin",
        "schedule",
        "commission",
      ];
      const hashTab = window.location.hash.replace("#", "") as BarberTab;
      const saved =
        (valid.includes(hashTab) ? hashTab : null) ??
        (window.sessionStorage.getItem("timo_barber_tab") as BarberTab | null) ??
        (window.localStorage.getItem("timo_barber_tab") as BarberTab | null);
      if (saved && valid.includes(saved)) {
        setTab(saved);
      }
    } catch {
      // ignore storage errors
    } finally {
      setTabRestored(true);
    }
  }, []);

  useEffect(() => {
    if (!tabRestored) return;
    try {
      window.sessionStorage.setItem("timo_barber_tab", tab);
      window.localStorage.setItem("timo_barber_tab", tab);
      window.history.replaceState(null, "", `#${tab}`);
    } catch {
      // ignore
    }
  }, [tab, tabRestored]);
  const [counterStep, setCounterStep] = useState<1 | 2 | 3>(1);
  const [lookupInput, setLookupInput] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [lookupShake, setLookupShake] = useState(0);
  const [activeCustomer, setActiveCustomer] =
    useState<CheckedInCustomer | null>(KNOWN_CUSTOMERS[0]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(["vip-cut"]);
  const [applyReward, setApplyReward] = useState(false);
  const [payMethod, setPayMethod] = useState<"Cash" | "Mobile Money" | "Card">(
    "Cash"
  );
  const [saleReceipt, setSaleReceipt] = useState<SaleReceipt | null>(null);

  const [walkName, setWalkName] = useState("");
  const [walkPhone, setWalkPhone] = useState("");
  const [walkEmail, setWalkEmail] = useState("");
  const [walkMsg, setWalkMsg] = useState("");

  const [copiedRef, setCopiedRef] = useState(false);
  const [toasts, setToasts] = useState<TopRightToastItem[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<TopRightToastItem, "id">) => {
    const id = `btoast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, ...toast }, ...prev].slice(0, 3));
  };
  const [analyticsRange, setAnalyticsRange] = useState<"7D" | "30D">("7D");
  const [cutHistoryDrawerOpen, setCutHistoryDrawerOpen] = useState(false);
  const signedBarber = MASTER_BARBERS[1];
  const barberReferralLink =
    "https://timofirstclass.com/signup?barber=kondwani-phiri";
  const activeBarberCutHistory = BARBER_CHAIR_CUT_HISTORY.filter(
    (c) => c.daysAgo <= CUT_RETENTION_DAYS
  );
  const expiredBarberCutCount =
    BARBER_CHAIR_CUT_HISTORY.length - activeBarberCutHistory.length;

  const handleScanOrSearch = (codeOrPhone: string) => {
    const clean = codeOrPhone.trim().toLowerCase();
    if (!clean) {
      setLookupError("Scan a QR code or enter a customer code / phone.");
      setLookupShake((s) => s + 1);
      return;
    }
    const found = KNOWN_CUSTOMERS.find(
      (c) =>
        c.code.toLowerCase() === clean ||
        c.phone.replace(/\s+/g, "").includes(clean.replace(/\s+/g, "")) ||
        c.name.toLowerCase().includes(clean)
    );
    if (!found) {
      setLookupError(
        "Unknown, replaced, or deactivated code. Check physical card or register walk-in."
      );
      setLookupShake((s) => s + 1);
      return;
    }
    setLookupError("");
    setActiveCustomer(found);
    setSaleReceipt(null);
    setApplyReward(false);
    setCounterStep(2);
  };

  const toggleService = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const selectedItems = SERVICE_PACKAGES.filter((p) =>
    selectedSlugs.includes(p.slug)
  );
  const originalTotal = selectedItems.reduce(
    (sum, p) => sum + parseMwk(p.price),
    0
  );
  const highestSinglePrice = selectedItems.reduce(
    (max, p) => Math.max(max, parseMwk(p.price)),
    0
  );
  const canRedeem = Boolean(activeCustomer && activeCustomer.points >= 50);
  const discountMwk =
    applyReward && canRedeem && selectedItems.length > 0
      ? Math.round(highestSinglePrice * 0.5)
      : 0;
  const finalTotal = Math.max(0, originalTotal - discountMwk);
  const pointsEarned = Math.floor(finalTotal / 1000);
  const commissionEarnedMwk = Math.round(finalTotal * 0.05);

  const handleConfirmSale = () => {
    if (!activeCustomer || selectedItems.length === 0) return;
    const spent = discountMwk > 0 ? 50 : 0;
    const receipt: SaleReceipt = {
      customerName: activeCustomer.name,
      customerCode: activeCustomer.code,
      services: selectedItems.map((s) => s.title),
      originalMwk: originalTotal,
      discountMwk,
      finalMwk: finalTotal,
      pointsEarned,
      pointsSpent: spent,
      commissionEarnedMwk,
      paymentMethod: payMethod,
    };
    setActiveCustomer({
      ...activeCustomer,
      points: activeCustomer.points - spent + pointsEarned,
    });
    setSaleReceipt(receipt);
    pushToast({
      title: "Counter Sale Confirmed",
      message: `MWK ${finalTotal.toLocaleString()} collected · +${pointsEarned} pts · +MWK ${commissionEarnedMwk.toLocaleString()} commission.`,
      tone: "gold",
    });
  };

  const [walkMsg, setWalkMsg] = useState("");
  const [walkErrors, setWalkErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
  }>({});
  const [walkShake, setWalkShake] = useState<Record<string, number>>({});

  const validateWalkField = (
    field: "name" | "phone" | "email",
    val: string
  ): string | undefined => {
    const trimmed = val.trim();
    if (field === "name" && trimmed.length < 2) {
      return "Customer full name must be at least 2 characters.";
    }
    if (
      field === "phone" &&
      !/^(?:\+?265|0)[\s-]?(?:88|99|98|31|21)\d{7}$|^[+\d\s().-]{9,}$/.test(
        trimmed
      )
    ) {
      return "Enter a valid Malawian phone number (e.g. +265 999 000 000).";
    }
    if (
      field === "email" &&
      trimmed.length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
    ) {
      return "Enter a valid email address or leave blank.";
    }
    return undefined;
  };

  const handleRegisterWalkIn = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      name: validateWalkField("name", walkName),
      phone: validateWalkField("phone", walkPhone),
      email: validateWalkField("email", walkEmail),
    };
    setWalkErrors(nextErrors);
    const firstKey = (["name", "phone", "email"] as const).find(
      (k) => Boolean(nextErrors[k])
    );
    if (firstKey) {
      setWalkShake((prev) => ({
        ...prev,
        ...(nextErrors.name ? { name: (prev.name ?? 0) + 1 } : {}),
        ...(nextErrors.phone ? { phone: (prev.phone ?? 0) + 1 } : {}),
        ...(nextErrors.email ? { email: (prev.email ?? 0) + 1 } : {}),
      }));
      const el = document.getElementById(`walk-${firstKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      setWalkMsg("");
      return;
    }
    const generatedCode = `FCB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const newCust: CheckedInCustomer = {
      code: generatedCode,
      name: walkName.trim(),
      phone: walkPhone.trim(),
      points: 0,
      recentCuts: [],
    };
    setActiveCustomer(newCust);
    setWalkMsg(
      `Registered ${newCust.name} (${newCust.code}) under your referral! Ready at counter.`
    );
    pushToast({
      title: "Walk-In Registered",
      message: `${newCust.name} (${newCust.code}) linked to your referral.`,
      tone: "gold",
    });
    setWalkName("");
    setWalkPhone("");
    setWalkEmail("");
  };

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(barberReferralLink);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      setCopiedRef(false);
    }
  };

  return (
    <div className="min-h-[100svh] w-full bg-[#f6f6f6] pb-24 text-[#111111] lg:pb-12">
      {/* Top Sticky Staff Header */}
      <header className="sticky top-0 z-30 border-b border-[#e5e5e5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-2.5">
            <Image
              src={SITE_INFO.logo}
              alt="TIMO FIRST CLASS Logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover ring-1 ring-[#e5e5e5]"
            />
            <div>
              <p className="text-xs font-semibold tracking-tight text-[#111111] sm:text-sm">
                TIMO FIRST CLASS
              </p>
              <p className="text-[10px] text-[#6e6e6e]">
                Barber &amp; Counter Portal
              </p>
            </div>
          </div>

          {/* Desktop Center Tab Switcher — Single-Purpose Pages */}
          <nav
            aria-label="Barber desktop navigation"
            className="hidden items-center gap-1 rounded-full bg-[#f2f2f2] p-1 lg:flex"
          >
            {[
              { id: "counter" as BarberTab, label: "Counter" },
              { id: "stats" as BarberTab, label: "Statistics" },
              { id: "portfolio" as BarberTab, label: "Portfolio" },
              { id: "walkin" as BarberTab, label: "Walk-In" },
              { id: "schedule" as BarberTab, label: "Chairs" },
              { id: "commission" as BarberTab, label: "My 5%" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  tab === item.id
                    ? "bg-[#111111] text-white shadow-2xs"
                    : "text-[#525252] hover:text-[#111111]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/portal"
              className="rounded-full border border-[#e5e5e5] bg-white px-3 py-1.5 text-[11px] font-medium text-[#525252] transition-colors hover:border-[#111111] hover:text-[#111111]"
            >
              Customer UI
            </Link>
            <Link
              href="/admin"
              className="hidden rounded-full border border-[#e5e5e5] bg-white px-3 py-1.5 text-[11px] font-medium text-[#525252] transition-colors hover:border-[#111111] hover:text-[#111111] sm:inline-flex"
            >
              Admin
            </Link>
            <Link
              href="/"
              className="rounded-full border border-[#e5e5e5] bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#111111] hover:border-[#111111]"
            >
              Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-full bg-[#111111] px-3.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-red-600"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Container: Centered single-column on mobile, 12-col counter workstation on desktop */}
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-6 px-4 pt-5 md:px-8 md:pt-8 lg:grid-cols-12">
        {/* LEFT COLUMN (Barber Identity + Live Check-In Card on Counter tab only) */}
        <aside
          className={
            tab === "counter"
              ? "space-y-4 lg:col-span-5 xl:col-span-4"
              : "hidden"
          }
        >
          <div className="rounded-3xl bg-[#111111] p-6 text-white shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xs font-bold text-[#111111]">
                  KP
                </span>
                <div>
                  <p className="text-[11px] text-white/60">Signed in as Barber</p>
                  <p className="text-sm font-semibold tracking-tight">
                    {signedBarber.name}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10px] text-[#f59e0b]">
                5% Rate
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <p className="text-[11px] text-white/65">My Today Commission</p>
                <p className="mt-1 font-mono text-xl font-semibold text-white">
                  MWK 1,000
                </p>
                <p className="mt-0.5 text-[10px] text-white/55">
                  Own referrals only
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <p className="text-[11px] text-white/65">My Day&apos;s Chairs</p>
                <p className="mt-1 font-mono text-xl font-semibold text-white">
                  {MY_TODAY_BOOKINGS.length}
                </p>
                <p className="mt-0.5 text-[10px] text-white/55">
                  Role-scoped view
                </p>
              </div>
            </div>

            {/* Active Checked-In Customer Pill */}
            {activeCustomer && (
              <div className="mt-5 rounded-2xl bg-white p-4 text-[#111111]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-medium text-[#6e6e6e] uppercase">
                      Active Counter Check-In
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                      {activeCustomer.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#6e6e6e]">
                      {activeCustomer.code} ·{" "}
                      {activeCustomer.paidBookingService
                        ? `Paid: ${activeCustomer.paidBookingService}`
                        : "Counter Pay"}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#111111] px-3 py-1 font-mono text-xs font-semibold text-white">
                    {activeCustomer.points} pts
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Privacy & Access Reminder Card (SEC-06 / FBK-04) */}
          <div className="flex items-start gap-3 rounded-3xl border border-[#e5e5e5] bg-white p-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5f5f5] text-[#111111]">
              <ShieldLockIcon className="h-4 w-4" />
            </span>
            <div className="text-xs leading-relaxed text-[#6e6e6e]">
              <p className="font-semibold text-[#111111]">
                Role-Scoped Privacy (SEC-06)
              </p>
              <p className="mt-0.5">
                You see only your own bookings and 5% commission. Customer
                reviews remain private to the Shop Administrator.
              </p>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN (Main Counter Flow) */}
        <main
          className={
            tab === "counter"
              ? "space-y-5 lg:col-span-7 xl:col-span-8"
              : "space-y-5 lg:col-span-12"
          }
        >
          {/* ================= TAB 1: COUNTER WORKFLOW STEPPER (1-2-3) ================= */}
          {tab === "counter" && (
            <div className="space-y-4">
              {/* Stepper Header */}
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-4 sm:p-5">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { num: 1 as const, label: "Find Customer" },
                    { num: 2 as const, label: "Select Service" },
                    { num: 3 as const, label: "Confirm Sale" },
                  ].map((st) => {
                    const current = !saleReceipt && counterStep === st.num;
                    const done = Boolean(saleReceipt) || counterStep > st.num;
                    return (
                      <button
                        key={st.num}
                        type="button"
                        disabled={st.num > 1 && !activeCustomer}
                        onClick={() => {
                          if (!saleReceipt) setCounterStep(st.num);
                        }}
                        className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                          current
                            ? "border-[#111111] bg-[#111111] text-white"
                            : done
                              ? "border-[#e5e5e5] bg-[#fffbeb] text-[#111111]"
                              : "border-[#e5e5e5] bg-[#fafafa] text-[#6e6e6e]"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                            current
                              ? "bg-[#e58e1a] text-white"
                              : done
                                ? "bg-[#111111] text-[#fbbf24]"
                                : "bg-white text-[#6e6e6e] ring-1 ring-[#e5e5e5]"
                          }`}
                        >
                          {done ? "✓" : st.num}
                        </span>
                        <span className="truncate text-xs font-semibold">
                          {st.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {saleReceipt ? (
                /* Counter Sale Receipt Ticket with Celebration Animation */
                <div className="celebrate-pop rounded-3xl bg-[#111111] p-5 text-white">
                  <div className="rounded-2xl bg-white p-6 text-[#111111]">
                    <div className="flex flex-col items-center border-b border-dashed border-[#d4d4d4] pb-4 text-center">
                      <span className="gold-pulse flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-[#fbbf24]">
                        <CheckCircleIcon className="h-6 w-6" />
                      </span>
                      <p className="mt-2.5 text-xs font-medium text-[#6e6e6e]">
                        Counter Sale Confirmed
                      </p>
                      <p className="mt-1 text-base font-semibold text-[#111111]">
                        {saleReceipt.customerName} ({saleReceipt.customerCode})
                      </p>
                    </div>

                    <div className="my-4 space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#6e6e6e]">Services</span>
                        <span className="text-right font-medium text-[#111111]">
                          {saleReceipt.services.join(", ")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6e6e6e]">Payment Method</span>
                        <span className="font-medium text-[#111111]">
                          {saleReceipt.paymentMethod}
                        </span>
                      </div>
                      {saleReceipt.pointsSpent > 0 && (
                        <div className="flex justify-between text-[#e58e1a]">
                          <span>50-Pt Reward (50% Off)</span>
                          <span className="font-mono">
                            -MWK {saleReceipt.discountMwk.toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-[#6e6e6e]">Points Credited</span>
                        <span className="font-mono font-semibold text-[#111111]">
                          +{saleReceipt.pointsEarned} pts
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6e6e6e]">
                          Your 5% Commission
                        </span>
                        <span className="font-mono font-semibold text-[#111111]">
                          +MWK{" "}
                          {saleReceipt.commissionEarnedMwk.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-dashed border-[#d4d4d4] pt-4">
                      <span className="text-xs font-medium text-[#6e6e6e]">
                        Total Collected
                      </span>
                      <span className="font-mono text-lg font-semibold text-[#111111]">
                        MWK {saleReceipt.finalMwk.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSaleReceipt(null);
                      setCounterStep(1);
                    }}
                    className="mt-4 w-full cursor-pointer rounded-xl bg-white py-3 text-xs font-semibold text-[#111111] hover:bg-[#fffbeb]"
                  >
                    Record Next Customer →
                  </button>
                </div>
              ) : counterStep === 1 ? (
                /* STEP 1 OF 3: SCAN QR OR SEARCH CUSTOMER */
                <div className="form-switch-anim rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold tracking-wider text-[#d97706] uppercase">
                        Step 1 of 3
                      </p>
                      <h1 className="mt-0.5 text-base font-semibold text-[#111111]">
                        Scan QR Code or Search Customer
                      </h1>
                      <p className="text-xs text-[#6e6e6e]">
                        Camera check-in or lookup by customer code / +265 phone.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleScanOrSearch("FCB-8F92A1")}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#111111] px-4 text-xs font-medium text-white hover:bg-[#d97706]"
                    >
                      <ScanIcon className="h-4 w-4" />
                      <span>Simulate QR Scan</span>
                    </button>
                  </div>

                  <div
                    key={`lookup-${lookupShake}`}
                    className={`flex gap-2 ${lookupShake ? "input-shake" : ""}`}
                  >
                    <input
                      type="text"
                      value={lookupInput}
                      onChange={(e) => {
                        setLookupInput(e.target.value);
                        if (lookupError) setLookupError("");
                      }}
                      placeholder="Enter code (FCB-...) or +265 phone"
                      aria-label="Customer code or phone"
                      aria-invalid={Boolean(lookupError)}
                      className="field-input h-11 flex-1 rounded-xl px-4 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleScanOrSearch(lookupInput)}
                      className="min-h-11 cursor-pointer rounded-xl bg-[#111111] px-5 text-xs font-medium text-white hover:bg-[#262626]"
                    >
                      Find
                    </button>
                  </div>

                  {lookupError && (
                    <p className="text-xs font-medium text-[#dc2626]">
                      {lookupError}
                    </p>
                  )}

                  {activeCustomer && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4">
                      <div>
                        <p className="font-mono text-[10px] font-semibold text-[#6e6e6e] uppercase">
                          Checked In Client
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                          {activeCustomer.name} · {activeCustomer.code}
                        </p>
                        <p className="font-mono text-[11px] text-[#6e6e6e]">
                          Balance: {activeCustomer.points} pts
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCounterStep(2)}
                        className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#d97706]"
                      >
                        Next: Select Service →
                      </button>
                    </div>
                  )}
                </div>
              ) : counterStep === 2 ? (
                /* STEP 2 OF 3: SELECT SERVICE & PAYMENT METHOD */
                <div className="form-switch-anim rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold tracking-wider text-[#d97706] uppercase">
                        Step 2 of 3 · {activeCustomer?.name}
                      </p>
                      <h2 className="mt-0.5 text-base font-semibold text-[#111111]">
                        Select Services Performed (Auto Total)
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCounterStep(1)}
                      className="cursor-pointer rounded-xl border border-[#e5e5e5] px-3 py-1.5 text-xs font-medium text-[#525252] hover:text-[#111111]"
                    >
                      ← Back
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {SERVICE_PACKAGES.map((svc) => {
                      const active = selectedSlugs.includes(svc.slug);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleService(svc.slug)}
                          aria-pressed={active}
                          className={`flex min-h-[72px] cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? "border-[#111111] bg-[#111111] text-white"
                              : "border-[#e5e5e5] bg-[#fafafa] text-[#111111] hover:border-[#111111]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold leading-tight">
                              {svc.title}
                            </span>
                            <ScissorsIcon className="h-3.5 w-3.5 shrink-0 opacity-70" />
                          </div>
                          <span
                            className={`mt-2 font-mono text-xs ${
                              active ? "text-white/85" : "text-[#6e6e6e]"
                            }`}
                          >
                            {svc.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!canRedeem || selectedItems.length === 0}
                    onClick={() => setApplyReward((p) => !p)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                      applyReward
                        ? "border-[#e58e1a] bg-[#fff7ed] text-[#111111]"
                        : "border-[#e5e5e5] bg-[#fafafa] text-[#525252]"
                    }`}
                  >
                    <span>
                      Apply 50-Pt Reward (50% off 1 service)
                      <span className="block text-[11px] text-[#6e6e6e]">
                        {canRedeem
                          ? `Customer has ${activeCustomer?.points} pts`
                          : "Needs 50+ pts"}
                      </span>
                    </span>
                    <span className="font-mono font-semibold">
                      {applyReward ? "APPLIED ✓" : "OFF"}
                    </span>
                  </button>

                  <div className="grid grid-cols-3 gap-2.5">
                    {(["Cash", "Mobile Money", "Card"] as const).map(
                      (method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPayMethod(method)}
                          className={`min-h-11 cursor-pointer rounded-xl border text-xs font-medium transition-colors ${
                            payMethod === method
                              ? "border-[#111111] bg-[#111111] text-white"
                              : "border-[#e5e5e5] bg-white text-[#525252] hover:border-[#111111]"
                          }`}
                        >
                          {method}
                        </button>
                      )
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ececec] pt-4">
                    <div>
                      <p className="text-xs text-[#6e6e6e]">Calculated Total</p>
                      <p className="font-mono text-2xl font-semibold text-[#111111]">
                        MWK {finalTotal.toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={selectedItems.length === 0}
                      onClick={() => setCounterStep(3)}
                      className="min-h-11 cursor-pointer rounded-xl bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#d97706] disabled:opacity-40"
                    >
                      Next: Review &amp; Confirm →
                    </button>
                  </div>
                </div>
              ) : (
                /* STEP 3 OF 3: REVIEW & CONFIRM TRANSACTION */
                <div className="form-switch-anim rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold tracking-wider text-[#d97706] uppercase">
                        Step 3 of 3
                      </p>
                      <h2 className="mt-0.5 text-base font-semibold text-[#111111]">
                        Confirm Transaction &amp; Credit Points
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCounterStep(2)}
                      className="cursor-pointer rounded-xl border border-[#e5e5e5] px-3 py-1.5 text-xs font-medium text-[#525252] hover:text-[#111111]"
                    >
                      ← Edit Services
                    </button>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#6e6e6e]">Customer</span>
                      <span className="font-semibold text-[#111111]">
                        {activeCustomer?.name} ({activeCustomer?.code})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6e6e6e]">Services</span>
                      <span className="text-right font-medium text-[#111111]">
                        {selectedItems.map((s) => s.title).join(", ")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6e6e6e]">Payment Method</span>
                      <span className="font-medium text-[#111111]">
                        {payMethod}
                      </span>
                    </div>
                    {discountMwk > 0 && (
                      <div className="flex justify-between text-[#d97706]">
                        <span>50-Pt Reward Applied</span>
                        <span className="font-mono font-semibold">
                          -MWK {discountMwk.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#6e6e6e]">Points to Award</span>
                      <span className="font-mono font-semibold text-[#111111]">
                        +{pointsEarned} pts
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6e6e6e]">Your 5% Commission</span>
                      <span className="font-mono font-semibold text-[#d97706]">
                        +MWK {commissionEarnedMwk.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#e5e5e5] pt-3 text-sm font-semibold text-[#111111]">
                      <span>Total Due</span>
                      <span className="font-mono">
                        MWK {finalTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmSale}
                    className="w-full cursor-pointer rounded-xl bg-[#111111] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#d97706]"
                  >
                    Confirm &amp; Complete Sale
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 2: REGISTER WALK-IN + PHYSICAL CARD ================= */}
          {tab === "walkin" && (
            <form
              onSubmit={handleRegisterWalkIn}
              className="space-y-4 rounded-3xl border border-[#e5e5e5] bg-white p-6"
            >
              <div>
                <h1 className="text-base font-semibold text-[#111111]">
                  Register Walk-In &amp; Generate QR Loyalty Code (REG-10)
                </h1>
                <p className="text-xs text-[#6e6e6e]">
                  Name &amp; Malawian phone are required; email is optional and
                  linking auto-credits your 5% referral commission.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="walk-name"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Customer Full Name *
                  </label>
                  <input
                    key={`walk-name-${walkShake.name ?? 0}`}
                    id="walk-name"
                    type="text"
                    value={walkName}
                    aria-invalid={Boolean(walkErrors.name)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWalkName(val);
                      if (walkErrors.name) {
                        setWalkErrors((prev) => ({
                          ...prev,
                          name: validateWalkField("name", val),
                        }));
                      }
                    }}
                    placeholder="e.g. Pemphero Nkhoma"
                    className={`h-11 w-full rounded-xl border bg-[#fafafa] px-3 text-xs focus:outline-none ${
                      walkErrors.name
                        ? "input-shake border-red-500 bg-red-50/40"
                        : "border-[#e5e5e5] focus:border-[#111111]"
                    }`}
                  />
                  {walkErrors.name && (
                    <p className="text-[11px] font-medium text-red-600">
                      {walkErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="walk-phone"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Malawian Phone Number *
                  </label>
                  <input
                    key={`walk-phone-${walkShake.phone ?? 0}`}
                    id="walk-phone"
                    type="tel"
                    value={walkPhone}
                    aria-invalid={Boolean(walkErrors.phone)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWalkPhone(val);
                      if (walkErrors.phone) {
                        setWalkErrors((prev) => ({
                          ...prev,
                          phone: validateWalkField("phone", val),
                        }));
                      }
                    }}
                    placeholder="+265 999 000 000"
                    className={`h-11 w-full rounded-xl border bg-[#fafafa] px-3 text-xs focus:outline-none ${
                      walkErrors.phone
                        ? "input-shake border-red-500 bg-red-50/40"
                        : "border-[#e5e5e5] focus:border-[#111111]"
                    }`}
                  />
                  {walkErrors.phone && (
                    <p className="text-[11px] font-medium text-red-600">
                      {walkErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="walk-email"
                  className="text-xs font-medium text-[#111111]"
                >
                  Email Address{" "}
                  <span className="font-normal text-[#6e6e6e]">(Optional)</span>
                </label>
                <input
                  key={`walk-email-${walkShake.email ?? 0}`}
                  id="walk-email"
                  type="email"
                  value={walkEmail}
                  aria-invalid={Boolean(walkErrors.email)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWalkEmail(val);
                    if (walkErrors.email) {
                      setWalkErrors((prev) => ({
                        ...prev,
                        email: validateWalkField("email", val),
                      }));
                    }
                  }}
                  placeholder="client@example.com (optional)"
                  className={`h-11 w-full rounded-xl border bg-[#fafafa] px-3 text-xs focus:outline-none ${
                    walkErrors.email
                      ? "input-shake border-red-500 bg-red-50/40"
                      : "border-[#e5e5e5] focus:border-[#111111]"
                  }`}
                />
                {walkErrors.email && (
                  <p className="text-[11px] font-medium text-red-600">
                    {walkErrors.email}
                  </p>
                )}
              </div>

              {walkMsg && (
                <p className="rounded-xl bg-[#fafafa] p-3 text-xs font-medium text-[#111111] ring-1 ring-[#e5e5e5]">
                  {walkMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-[#111111] py-3.5 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                Register Walk-In &amp; Link Card
              </button>
            </form>
          )}

          {/* ================= TAB 3: MY DAY'S BOOKINGS ================= */}
          {tab === "schedule" && (
            <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-4">
              <div>
                <h1 className="text-base font-semibold text-[#111111]">
                  My Day&apos;s Bookings ({signedBarber.name})
                </h1>
                <p className="text-xs text-[#6e6e6e]">
                  Confirmed online appointments assigned to your chair today.
                </p>
              </div>

              <div className="space-y-3">
                {MY_TODAY_BOOKINGS.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#111111]">
                        {b.time} · {b.customer}
                      </p>
                      <p className="text-xs text-[#525252]">{b.service}</p>
                      <p className="font-mono text-[11px] text-[#6e6e6e]">
                        {b.paid}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium ${
                        b.status === "Checked In"
                          ? "bg-[#111111] text-white"
                          : "bg-white text-[#525252] ring-1 ring-[#e5e5e5]"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 4: MY 5% COMMISSION & REFERRAL LINK ================= */}
          {tab === "commission" && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#e5e5e5] bg-white p-6 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <h1 className="text-base font-semibold text-[#111111]">
                    My Personal Referral Link &amp; QR (REF-04)
                  </h1>
                  <p className="max-w-md text-xs text-[#6e6e6e]">
                    Earn <strong>5% daily referral commission</strong> on all
                    services paid by customers who join through your link.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#262626]"
                >
                  <CopyIcon className="h-3.5 w-3.5" />
                  <span>{copiedRef ? "Link Copied!" : "Copy Referral Link"}</span>
                </button>
              </div>

              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    My Referral Sales Behind Commission
                  </h2>
                  <span className="font-mono text-xs font-semibold text-[#111111]">
                    Month Total: MWK 59,000
                  </span>
                </div>

                <div className="divide-y divide-[#f2f2f2]">
                  {MY_COMMISSION_SALES.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between py-3.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#111111]">
                          {row.customer} · {row.service}
                        </p>
                        <p className="text-[11px] text-[#6e6e6e]">
                          Paid MWK {row.paidMwk.toLocaleString()} · {row.time}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#111111]">
                        +MWK {row.commMwk.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {/* ================= TAB 5: STATISTICS & PERFORMANCE GRAPHS ================= */}
          {tab === "stats" && (
            <div className="space-y-5">
              {/* Top Metric Cards (Own Scope Only · SEC-06) */}
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5">
                  <p className="text-[11px] font-medium text-[#6e6e6e]">
                    Gross Cut Revenue
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-semibold text-[#111111]">
                    MWK 605K
                  </p>
                  <p className="mt-1 font-mono text-[10px] font-medium text-[#e58e1a]">
                    Last 7 days · 128 cuts
                  </p>
                </div>

                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5">
                  <p className="text-[11px] font-medium text-[#6e6e6e]">
                    Gross 5% Commission
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-semibold text-[#111111]">
                    MWK 59,000
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#6e6e6e]">
                    This month · Own referrals
                  </p>
                </div>

                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5">
                  <p className="text-[11px] font-medium text-[#6e6e6e]">
                    QR Scans &amp; Check-Ins
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-semibold text-[#111111]">
                    124 Scans
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#6e6e6e]">
                    96% QR · 4% Phone lookup
                  </p>
                </div>

                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5">
                  <p className="text-[11px] font-medium text-[#6e6e6e]">
                    Walk-In Referrals
                  </p>
                  <p className="mt-1.5 font-mono text-xl font-semibold text-[#111111]">
                    19 Joined
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#6e6e6e]">
                    Linked to {signedBarber.name}
                  </p>
                </div>
              </div>

              {/* Visual Chart: Gross Revenue & Commission Trend + Cuts Made */}
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 xl:col-span-7">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Daily Gross Commission &amp; Cuts Graph
                      </h2>
                      <p className="text-xs text-[#6e6e6e]">
                        Calculated from confirmed counter sales and online
                        check-ins.
                      </p>
                    </div>
                    <div className="flex rounded-full bg-[#f2f2f2] p-1">
                      {(["7D", "30D"] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setAnalyticsRange(r)}
                          className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-medium ${
                            analyticsRange === r
                              ? "bg-[#111111] text-white"
                              : "text-[#6e6e6e]"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clean Bar Graph in Black + Accent Amber */}
                  <div className="grid h-48 grid-cols-7 items-end gap-2 border-b border-[#ececec] pb-3 pt-4">
                    {BARBER_WEEKLY_ANALYTICS.map((d) => {
                      const mult = analyticsRange === "30D" ? 3.4 : 1;
                      const maxVal = 145000;
                      const barPct = Math.min(
                        100,
                        Math.round((d.grossMwk / maxVal) * 100)
                      );
                      const commDisplay = Math.round(d.commMwk * mult);
                      return (
                        <div
                          key={d.day}
                          className="group flex h-full flex-col items-center justify-end gap-1.5"
                        >
                          <span className="font-mono text-[9px] font-semibold text-[#111111]">
                            {d.cuts}
                          </span>
                          <div className="relative flex w-full max-w-[34px] flex-1 items-end overflow-hidden rounded-t-xl bg-[#f5f5f5]">
                            <div
                              style={{ height: `${barPct}%` }}
                              className={`w-full rounded-t-xl transition-all duration-500 ${
                                d.day === "Sat"
                                  ? "bg-[#e58e1a]"
                                  : "bg-[#111111] group-hover:bg-[#333333]"
                              }`}
                              title={`${d.day}: ${d.cuts} cuts · MWK ${commDisplay.toLocaleString()} comm`}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-[#6e6e6e]">
                            {d.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6e6e6e]">
                    <span>Bar height = Daily Cut Revenue (MWK)</span>
                    <span className="font-mono text-[#111111]">
                      Peak Day: Sat (29 cuts · MWK 4,250 comm)
                    </span>
                  </div>
                </div>

                {/* Cuts Breakdown & QR Scan Analysis */}
                <div className="space-y-4 xl:col-span-5">
                  <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3.5">
                    <h2 className="text-sm font-semibold text-[#111111]">
                      Cuts Made by Service
                    </h2>
                    <div className="space-y-3">
                      {BARBER_CUT_MIX.map((item) => (
                        <div key={item.name} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#111111]">
                              {item.name} ({item.count})
                            </span>
                            <span className="font-mono text-[11px] text-[#6e6e6e]">
                              MWK {item.revenueMwk.toLocaleString()}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#f2f2f2]">
                            <div
                              style={{ width: `${item.pct}%` }}
                              className="h-full rounded-full bg-[#111111]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3">
                    <h2 className="text-sm font-semibold text-[#111111]">
                      QR Scans &amp; Check-In Breakdown
                    </h2>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-2xl bg-[#fafafa] p-3">
                        <p className="text-[11px] text-[#6e6e6e]">
                          Camera QR Scans
                        </p>
                        <p className="mt-0.5 font-mono text-base font-semibold text-[#111111]">
                          98
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#fafafa] p-3">
                        <p className="text-[11px] text-[#6e6e6e]">
                          Physical Cards
                        </p>
                        <p className="mt-0.5 font-mono text-base font-semibold text-[#111111]">
                          26
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#fafafa] p-3">
                        <p className="text-[11px] text-[#6e6e6e]">
                          Online Check-Ins
                        </p>
                        <p className="mt-0.5 font-mono text-base font-semibold text-[#111111]">
                          41
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#fafafa] p-3">
                        <p className="text-[11px] text-[#6e6e6e]">
                          50-Pt Redemptions
                        </p>
                        <p className="mt-0.5 font-mono text-base font-semibold text-[#e58e1a]">
                          9
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Scans + My Cuts Gallery */}
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 xl:col-span-5">
                  <h2 className="mb-3 text-sm font-semibold text-[#111111]">
                    Recent Check-In Scans Today
                  </h2>
                  <div className="divide-y divide-[#f2f2f2]">
                    {RECENT_SCANS_LOG.map((scan) => (
                      <div key={scan.id} className="py-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#111111]">
                            {scan.customer}
                          </span>
                          <span className="font-mono text-[10px] text-[#8c8c8c]">
                            {scan.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#6e6e6e]">
                          {scan.method} · {scan.cutShown}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 xl:col-span-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-[#111111]">
                        30-Day Chair Cut History ({signedBarber.name})
                      </h2>
                      <p className="text-[11px] text-[#6e6e6e]">
                        Cuts older than 30 days disappear automatically (
                        {expiredBarberCutCount} archived &gt;30d).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCutHistoryDrawerOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e5e5e5] px-3 py-1 text-[11px] font-medium text-[#111111] hover:border-[#111111]"
                    >
                      <ClockIcon className="h-3.5 w-3.5" />
                      <span>History Drawer ({activeBarberCutHistory.length})</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeBarberCutHistory.map((cut) => {
                      const daysLeft = CUT_RETENTION_DAYS - cut.daysAgo;
                      return (
                        <div
                          key={cut.id}
                          className="flex items-center gap-3 overflow-hidden rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-2.5"
                        >
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f2f2f2]">
                            <Image
                              src={cut.image}
                              alt={cut.title}
                              fill
                              sizes="64px"
                              className="object-cover object-[50%_28%]"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#111111]">
                              {cut.customer} · {cut.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-[#6e6e6e]">
                              {cut.service} · MWK {cut.amountMwk.toLocaleString()}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] font-medium text-[#e58e1a]">
                              {cut.daysAgo === 0 ? "Today" : `${cut.daysAgo}d ago`}{" "}
                              · Clears in {daysLeft}d
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ================= TAB 6: DEDICATED PORTFOLIO (WITH CUSTOMER NAMES) ================= */}
          {tab === "portfolio" && (
            <div className="space-y-5">
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-base font-semibold text-[#111111]">
                      Barber Portfolio — Cuts &amp; Serviced Clients ({signedBarber.name})
                    </h1>
                    <p className="text-xs text-[#6e6e6e]">
                      Each cut image is paired with the service performed and
                      the client served.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#fffbeb] px-3 py-1 font-mono text-[11px] font-semibold text-[#b45309]">
                    {signedBarber.cuts.length} Signature Cuts
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {signedBarber.cuts.map((cut) => (
                    <div
                      key={cut.title}
                      className="overflow-hidden rounded-2xl border border-[#e5e5e5] bg-[#fafafa]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f2f2]">
                        <Image
                          src={cut.image}
                          alt={`${cut.title} for ${cut.clientName ?? "Client"}`}
                          fill
                          sizes="260px"
                          className="object-cover object-[50%_28%]"
                        />
                      </div>
                      <div className="space-y-1 p-3.5 text-xs">
                        <p className="truncate font-semibold text-[#111111]">
                          {cut.title}
                        </p>
                        <p className="truncate font-medium text-[#d97706]">
                          Client: {cut.clientName ?? "Walk-In Guest"}
                        </p>
                        <p className="font-mono text-[11px] text-[#6e6e6e]">
                          {cut.service} · {cut.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Centered Full-Width Mobile Bottom Navigation Dock (Hidden on lg+ desktop) */}
      <nav
        aria-label="Barber mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#e5e5e5] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center py-2 text-center">
          {[
            {
              id: "counter" as BarberTab,
              label: "Counter",
              icon: <ScanIcon className="h-5 w-5" />,
            },
            {
              id: "stats" as BarberTab,
              label: "Stats",
              icon: <BarChartIcon className="h-5 w-5" />,
            },
            {
              id: "portfolio" as BarberTab,
              label: "Portfolio",
              icon: <ScissorsIcon className="h-5 w-5" />,
            },
            {
              id: "walkin" as BarberTab,
              label: "Walk-In",
              icon: <UserPlusIcon className="h-5 w-5" />,
            },
            {
              id: "schedule" as BarberTab,
              label: "Chairs",
              icon: <CalendarIcon className="h-5 w-5" />,
            },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex cursor-pointer flex-col items-center gap-1 py-1 text-[10px] font-medium ${
                  active ? "text-[#111111]" : "text-[#8c8c8c]"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-[#111111] text-white" : ""
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Slide-Over Drawer: 30-Day Barber Cut History */}
      {cutHistoryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    30-Day Chair Cut History
                  </h3>
                  <p className="text-xs text-[#6e6e6e]">
                    Showing cuts from the last 30 days · {expiredBarberCutCount}{" "}
                    expired (&gt;30d) hidden
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCutHistoryDrawerOpen(false)}
                  aria-label="Close barber cut history drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                {activeBarberCutHistory.map((cut) => (
                  <div
                    key={cut.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f2f2f2]">
                      <Image
                        src={cut.image}
                        alt={cut.title}
                        fill
                        sizes="64px"
                        className="object-cover object-[50%_28%]"
                      />
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="truncate font-semibold text-[#111111]">
                        {cut.customer}
                      </p>
                      <p className="truncate text-[11px] text-[#525252]">
                        {cut.title} ({cut.service})
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#e58e1a]">
                        {cut.daysAgo === 0 ? "Today" : `${cut.daysAgo} days ago`}{" "}
                        · Auto-removes in {CUT_RETENTION_DAYS - cut.daysAgo}d
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#111111]">
                      MWK {cut.amountMwk.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCutHistoryDrawerOpen(false)}
              className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}
      {/* Top-Right 5s Auto-Dismiss Toast Notifications */}
      <TopRightToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
