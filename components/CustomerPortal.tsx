"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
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
  AwardIcon,
  BellIcon,
  CalendarIcon,
  CameraIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  HomeIcon,
  MessageSquareIcon,
  QrCodeIcon,
  ScissorsIcon,
  ShareIcon,
  ShieldLockIcon,
  UserIcon,
  UsersIcon,
} from "./PortalIcons";

type CustomerTab =
  | "qr"
  | "overview"
  | "points"
  | "book"
  | "feedback"
  | "alerts"
  | "profile";

interface LedgerEntry {
  id: string;
  title: string;
  subtitle: string;
  delta: number;
  date: string;
}

interface CustomerBooking {
  id: string;
  service: string;
  barber: string;
  slot: string;
  amountMwk: number;
  ref: string;
  status: "Confirmed" | "On My Way" | "Completed" | "Cancelled";
  hoursUntil: number;
}

const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: "l1",
    title: "VIP Cut + Styling",
    subtitle: "Visited · Timo Banda · Paid MWK 5,000",
    delta: 5,
    date: "Today, 09:15",
  },
  {
    id: "l2",
    title: "Visit Feedback Bonus",
    subtitle: "Private review sent to Admin (FBK-02)",
    delta: 5,
    date: "18 Dec 2026",
  },
  {
    id: "l3",
    title: "Friend Registered",
    subtitle: "Invited Yamikani C. via personal link (REF-02)",
    delta: 5,
    date: "14 Dec 2026",
  },
  {
    id: "l4",
    title: "Facial Treatment",
    subtitle: "Visited · Yamikani Chirwa · Paid MWK 10,000",
    delta: 10,
    date: "10 Dec 2026",
  },
  {
    id: "l5",
    title: "50% Reward Redeemed",
    subtitle: "Applied on VIP Cut (MWK 2,500 saved)",
    delta: -50,
    date: "02 Dec 2026",
  },
];

const INITIAL_BOOKINGS: CustomerBooking[] = [
  {
    id: "b1",
    service: "VIP Cut",
    barber: "Timo Banda",
    slot: "Tomorrow · 11:00",
    amountMwk: 5000,
    ref: "PC-904812",
    status: "Confirmed",
    hoursUntil: 18,
  },
  {
    id: "b2",
    service: "Cut and Wash",
    barber: "Kondwani Phiri",
    slot: "18 Dec · 14:30",
    amountMwk: 5000,
    ref: "PC-904744",
    status: "Completed",
    hoursUntil: 0,
  },
];

const TIME_SLOTS = ["09:00", "10:30", "12:00", "14:30", "16:00", "18:00"];
const WHEEL_HOURS = [
  "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
];
const WHEEL_MINUTES = ["00", "15", "30", "45"];
const REVIEW_HIGHLIGHTS = [
  "Sharp Fade",
  "Spotless Hygiene",
  "Right On Time",
  "Great Hospitality",
  "Clean Beard Lineup",
];
const STAR_LABELS = ["", "Poor", "Fair", "Good", "Great", "Loved it"];

interface CustomerAlert {
  id: string;
  kind: "Expiry Warning" | "Promotion" | "Booking Reminder";
  title: string;
  body: string;
  channel: string;
  time: string;
  unread: boolean;
}

const INITIAL_ALERTS: CustomerAlert[] = [
  {
    id: "al-1",
    kind: "Expiry Warning",
    title: "30-Day Points Expiry Reminder (LOY-08)",
    body: "15 points earned in Dec 2025 stay active when you earn or redeem within 12 months. Book or check in before expiry.",
    channel: "Portal & Email",
    time: "2 hrs ago",
    unread: true,
  },
  {
    id: "al-2",
    kind: "Promotion",
    title: "December Executive Combo · Double Stamp Day",
    body: "Visit any Tuesday with a VIP Cut (MWK 5,000) or Facial Treatment (MWK 10,000) and unlock priority slot confirmation.",
    channel: "Portal & Email Only (No SMS)",
    time: "Yesterday",
    unread: true,
  },
  {
    id: "al-3",
    kind: "Booking Reminder",
    title: "Upcoming Chair: Tomorrow at 11:00",
    body: "Timo Banda · VIP Cut (MWK 5,000 via Online Checkout #OC-904812). Free cancel or reschedule up to 3 hrs before slot.",
    channel: "Service Notice",
    time: "18 Dec 2026",
    unread: false,
  },
];

const CUT_RETENTION_DAYS = 30;

interface CutHistoryRecord {
  id: string;
  title: string;
  service: string;
  barber: string;
  priceMwk: number;
  dateLabel: string;
  daysAgo: number;
  image: string;
}

const CUSTOMER_CUT_HISTORY: CutHistoryRecord[] = [
  {
    id: "ch-1",
    title: "Sponged Twist + Taper",
    service: "VIP Cut",
    barber: "Timo Banda",
    priceMwk: 5000,
    dateLabel: "Today, 09:15",
    daysAgo: 0,
    image: "/images/timo/vip-twist.webp",
  },
  {
    id: "ch-2",
    title: "Sharp Beard Lineup",
    service: "Cut and Wash",
    barber: "Kondwani Phiri",
    priceMwk: 5000,
    dateLabel: "6 days ago",
    daysAgo: 6,
    image: "/images/timo/clean-beard-lineup.webp",
  },
  {
    id: "ch-3",
    title: "Clay Detox & Steam",
    service: "Facial Treatment",
    barber: "Yamikani Chirwa",
    priceMwk: 10000,
    dateLabel: "19 days ago",
    daysAgo: 19,
    image: "/images/timo/facial-2.webp",
  },
  {
    id: "ch-4",
    title: "High Taper & Razor Line",
    service: "VIP Cut",
    barber: "Kondwani Phiri",
    priceMwk: 5000,
    dateLabel: "27 days ago",
    daysAgo: 27,
    image: "/images/timo/striped-high-fade.webp",
  },
  // Entries > 30 days ago automatically disappear from active view
  {
    id: "ch-5",
    title: "Mid Fade Classic",
    service: "Basic Cut",
    barber: "Timo Banda",
    priceMwk: 3000,
    dateLabel: "34 days ago",
    daysAgo: 34,
    image: "/images/timo/afro-taper.webp",
  },
  {
    id: "ch-6",
    title: "Wave Brush Sculpt",
    service: "VIP Cut",
    barber: "Kondwani Phiri",
    priceMwk: 5000,
    dateLabel: "42 days ago",
    daysAgo: 42,
    image: "/images/timo/wave-transform.webp",
  },
];

const INVITED_USERS = [
  {
    id: "inv-1",
    name: "Yamikani Chirwa",
    phone: "+265 992 104 331",
    status: "Registered" as const,
    points: 5,
    date: "14 Dec 2026",
  },
  {
    id: "inv-2",
    name: "Madalitso Phiri",
    phone: "+265 884 510 209",
    status: "Registered" as const,
    points: 5,
    date: "08 Dec 2026",
  },
  {
    id: "inv-3",
    name: "Tadala Mwanza",
    phone: "Link Clicked",
    status: "Clicked Only" as const,
    points: 0,
    date: "Today",
  },
];

function parsePriceMwk(priceStr: string): number {
  return Number(priceStr.replace(/[^\d]/g, "")) || 5000;
}

export function CustomerPortal() {
  const router = useRouter();
  const [tab, setTab] = useState<CustomerTab>("qr");
  const [tabRestored, setTabRestored] = useState(false);

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem("timo_portal_tab");
      window.localStorage.removeItem("timo_portal_tab");
      window.sessionStorage.removeItem("timo_auth_return");
    } catch {
      // ignore
    }
    router.push("/signup?mode=signin");
  };

  useEffect(() => {
    try {
      const valid: CustomerTab[] = [
        "qr",
        "overview",
        "points",
        "book",
        "feedback",
        "alerts",
        "profile",
      ];
      const hashTab = window.location.hash.replace("#", "") as CustomerTab;
      const saved =
        (valid.includes(hashTab) ? hashTab : null) ??
        (window.sessionStorage.getItem("timo_portal_tab") as CustomerTab | null) ??
        (window.localStorage.getItem("timo_portal_tab") as CustomerTab | null);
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
      window.sessionStorage.setItem("timo_portal_tab", tab);
      window.localStorage.setItem("timo_portal_tab", tab);
      window.history.replaceState(null, "", `#${tab}`);
    } catch {
      // ignore
    }
  }, [tab, tabRestored]);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [points, setPoints] = useState(65);
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [bookings, setBookings] = useState<CustomerBooking[]>(INITIAL_BOOKINGS);

  const [bookService, setBookService] = useState(SERVICE_PACKAGES[0].title);
  const [bookDate, setBookDate] = useState("2026-12-22");
  const [bookSlot, setBookSlot] = useState("10:30");
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [bookingReceipt, setBookingReceipt] = useState<CustomerBooking | null>(
    null
  );
  const [profileSubPage, setProfileSubPage] = useState<
    null | "profile" | "password" | "referral"
  >(null);

  const [copiedInvite, setCopiedInvite] = useState(false);
  const [emailPromos, setEmailPromos] = useState(true);
  const [customerName, setCustomerName] = useState("Chisomo Banda");
  const [customerEmail, setCustomerEmail] = useState("chisomo@malawi.mw");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [profileSavedMsg, setProfileSavedMsg] = useState("");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinMessage, setPinMessage] = useState("");
  const [pinShake, setPinShake] = useState(0);

  const [feedbackBarber, setFeedbackBarber] = useState(MASTER_BARBERS[0].name);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([
    "Sharp Fade",
  ]);
  const [feedbackNote, setFeedbackNote] = useState("");
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [showPrivateNotice, setShowPrivateNotice] = useState(true);
  const [alerts, setAlerts] = useState<CustomerAlert[]>(INITIAL_ALERTS);
  const [toasts, setToasts] = useState<TopRightToastItem[]>([]);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [cutHistoryDrawerOpen, setCutHistoryDrawerOpen] = useState(false);
  const [cancelBookingTarget, setCancelBookingTarget] =
    useState<CustomerBooking | null>(null);
  const hourWheelRef = useRef<HTMLDivElement>(null);
  const minuteWheelRef = useRef<HTMLDivElement>(null);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (toast: Omit<TopRightToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, ...toast }, ...prev].slice(0, 3));
  };

  const handleMarkComing = (booking: CustomerBooking) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === booking.id ? { ...b, status: "On My Way" } : b
      )
    );
    pushToast({
      title: "Barber Notified — You're Coming",
      message: `${booking.barber} knows you are on your way for ${booking.service} (${booking.slot}).`,
      tone: "gold",
    });
  };

  const triggerPhoneAlarm = (booking: CustomerBooking) => {
    // 1. Mobile vibration + subtle Web Audio alarm chime
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate([220, 100, 220]);
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        [0, 0.22].forEach((offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, now + offset);
          gain.gain.setValueAtTime(0.08, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.19);
        });
      }
    } catch {
      // AudioContext optional
    }

    // 2. Download native .ics Calendar Alarm (30m before slot)
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TIMO FIRST CLASS//Booking Alarm//EN",
      "BEGIN:VEVENT",
      `UID:${booking.ref}@timofirstclass.com`,
      "DTSTAMP:20261221T100000Z",
      "DTSTART:20261222T090000Z",
      "DTEND:20261222T094500Z",
      `SUMMARY:TIMO FIRST CLASS — ${booking.service} (${booking.barber})`,
      `DESCRIPTION:Ref #${booking.ref} · Chirimba along M1 Road, Lunzu Stage, Blantyre.`,
      "LOCATION:TIMO FIRST CLASS Barber Shop, Chirimba M1 Road, Blantyre",
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Chair reminder in 30 minutes at TIMO FIRST CLASS",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `timo-alarm-${booking.ref}.ics`;
    a.click();
    URL.revokeObjectURL(url);

    pushToast({
      title: "Phone Alarm & Calendar Set",
      message: `30-min phone alarm saved for ${booking.service} (${booking.slot}).`,
      tone: "gold",
    });
  };

  useEffect(() => {
    const activeBooking = INITIAL_BOOKINGS[0];
    if (!activeBooking || activeBooking.status !== "Confirmed") return;
    const timer = setTimeout(() => {
      setToasts([
        {
          id: "booking-reminder-init",
          title: `Chair Reminder · ${activeBooking.slot}`,
          message: `${activeBooking.service} with ${activeBooking.barber}. Let us know if you're coming or need to cancel.`,
          tone: "gold",
          actionLabel: "I'm Coming",
          onAction: () => {
            setBookings((prev) =>
              prev.map((b) =>
                b.id === activeBooking.id ? { ...b, status: "On My Way" } : b
              )
            );
            pushToast({
              title: "Barber Notified — You're Coming",
              message: `${activeBooking.barber} is expecting you for ${activeBooking.slot}.`,
              tone: "gold",
            });
          },
          secondaryLabel: "Cancel Booking",
          onSecondary: () => setCancelBookingTarget(activeBooking),
        },
      ]);
    }, 650);
    return () => clearTimeout(timer);
  }, []);

  const [bookHour = "10", bookMinute = "30"] = bookSlot.split(":");

  const selectWheelTime = (h: string, m: string) => {
    setBookSlot(`${h}:${m}`);
    const hi = WHEEL_HOURS.indexOf(h);
    const mi = WHEEL_MINUTES.indexOf(m);
    if (hi >= 0 && hourWheelRef.current) {
      hourWheelRef.current.scrollTo({ top: hi * 36, behavior: "smooth" });
    }
    if (mi >= 0 && minuteWheelRef.current) {
      minuteWheelRef.current.scrollTo({ top: mi * 36, behavior: "smooth" });
    }
  };

  const toggleHighlight = (tag: string) => {
    setSelectedHighlights((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const activeCutHistory = CUSTOMER_CUT_HISTORY.filter(
    (c) => c.daysAgo <= CUT_RETENTION_DAYS
  );
  const expiredCutHistoryCount =
    CUSTOMER_CUT_HISTORY.length - activeCutHistory.length;

  const customerCode = "FCB-8F92A1";
  const inviteUrl = `https://timofirstclass.com/signup?ref=${customerCode}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Get sharp cuts at TIMO FIRST CLASS Barber Shop in Blantyre! Join using my link: ${inviteUrl}`
  )}`;

  const selectedFeedbackBarberObj =
    MASTER_BARBERS.find((b) => b.name === feedbackBarber) ?? MASTER_BARBERS[0];
  const unreadAlertCount = alerts.filter((a) => a.unread).length;

  const initials = customerName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "CB";

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        setProfileSavedMsg("Profile photo updated.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    setProfileSavedMsg("Account details saved.");
    pushToast({
      title: "Profile Updated",
      message: `Saved profile settings for ${customerName.trim()}.`,
    });
  };

  const handleChangePin = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(newPin)) {
      setPinMessage("New PIN must be exactly 6 digits.");
      setPinShake((s) => s + 1);
      return;
    }
    if (newPin !== confirmPin) {
      setPinMessage("New PIN and confirmation do not match.");
      setPinShake((s) => s + 1);
      return;
    }
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setPinMessage("6-digit PIN updated securely.");
    pushToast({
      title: "PIN Updated",
      message: "Your 6-digit login PIN has been changed.",
    });
  };

  const handleMarkAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
    pushToast({
      title: "All Caught Up",
      message: "Marked all notifications and expiry reminders as read.",
    });
  };

  const selectedPkgObj =
    SERVICE_PACKAGES.find((p) => p.title === bookService) ??
    SERVICE_PACKAGES[0];
  const bookPriceMwk = parsePriceMwk(selectedPkgObj.price);

  const handleOnlineBook = (e: FormEvent) => {
    e.preventDefault();
    const ref = `OC-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBooking: CustomerBooking = {
      id: `b-${Date.now()}`,
      service: bookService,
      barber: "TIMO First Class Studio",
      slot: `${bookDate} · ${bookSlot}`,
      amountMwk: bookPriceMwk,
      ref,
      status: "Confirmed",
      hoursUntil: 24,
    };
    setBookings((prev) => [newBooking, ...prev]);
    setBookingReceipt(newBooking);
    setBookingDrawerOpen(false);
    pushToast({
      title: "Booking Confirmed & Alarm Ready",
      message: `${bookService} on ${bookDate} at ${bookSlot}. Tap to set your 30-min phone alarm.`,
      tone: "gold",
      actionLabel: "Set Phone Alarm",
      onAction: () => triggerPhoneAlarm(newBooking),
    });
  };

  const confirmCancelBooking = () => {
    if (!cancelBookingTarget) return;
    const cancelled = cancelBookingTarget;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === cancelled.id ? { ...b, status: "Cancelled" } : b
      )
    );
    setCancelBookingTarget(null);
    pushToast({
      title: "Booking Cancelled & Refunded",
      message: `MWK ${cancelled.amountMwk.toLocaleString()} refunded for ${cancelled.service} (${cancelled.slot}).`,
      tone: "warning",
    });
  };

  const handleSubmitFeedback = (e: FormEvent) => {
    e.preventDefault();
    if (feedbackDone) return;
    setPoints((p) => p + 5);
    setLedger((prev) => [
      {
        id: `l-${Date.now()}`,
        title: "Visit Feedback Bonus",
        subtitle: "Private review sent to Admin only (FBK-02)",
        delta: 5,
        date: "Just now",
      },
      ...prev,
    ]);
    setFeedbackDone(true);
    setFeedbackNote("");
    pushToast({
      title: "+5 Points Credited",
      message: `Private review for ${feedbackBarber} delivered to Shop Admin.`,
      tone: "gold",
    });
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      setCopiedInvite(false);
    }
  };

  const progressPct = Math.min(100, Math.round((points / 50) * 100));
  const ringCircumference = 2 * Math.PI * 26;
  const ringOffset =
    ringCircumference - (progressPct / 100) * ringCircumference;

  return (
    <div className="min-h-[100svh] w-full bg-[#f6f6f6] pb-24 text-[#111111] lg:pb-12">
      {/* Top Sticky Portal Header (Hidden on mobile when inside a dedicated Profile sub-page) */}
      <header
        className={`sticky top-0 z-30 border-b border-[#e5e5e5] bg-white/95 backdrop-blur-md ${
          profileSubPage ? "hidden lg:block" : ""
        }`}
      >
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
              <p className="text-[10px] text-[#6e6e6e]">Customer Loyalty Portal</p>
            </div>
          </div>

          {/* Desktop Center Tab Switcher */}
          <nav
            aria-label="Customer desktop navigation"
            className="hidden items-center gap-1 rounded-full bg-[#f2f2f2] p-1 lg:flex"
          >
            {[
              { id: "qr" as CustomerTab, label: "QR Pass" },
              { id: "overview" as CustomerTab, label: "Overview" },
              { id: "points" as CustomerTab, label: "Points & Invite" },
              { id: "book" as CustomerTab, label: "Book & Pay" },
              { id: "feedback" as CustomerTab, label: "Private Review" },
              { id: "alerts" as CustomerTab, label: "Alerts & Promos" },
              { id: "profile" as CustomerTab, label: "Profile" },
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
            {/* Notification Bell + Mobile-Style Popover Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifMenuOpen((prev) => !prev)}
                aria-expanded={notifMenuOpen}
                aria-label="Notifications and promotions"
                className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#111111] transition-colors hover:border-[#111111]"
              >
                <BellIcon className="h-4 w-4" />
                {unreadAlertCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e58e1a] px-1 font-mono text-[9px] font-bold text-white">
                    {unreadAlertCount}
                  </span>
                )}
              </button>

              {notifMenuOpen && (
                <>
                  <div
                    onClick={() => setNotifMenuOpen(false)}
                    className="fixed inset-0 z-40"
                    aria-hidden="true"
                  />
                  <div
                    role="dialog"
                    aria-label="Notifications menu"
                    className="fixed right-3 left-3 top-14 z-50 mx-auto max-w-sm rounded-3xl border border-[#e5e5e5] bg-white p-4 shadow-2xl sm:absolute sm:top-11 sm:right-0 sm:left-auto sm:w-88"
                  >
                    <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#111111]">
                          Notifications
                        </span>
                        {unreadAlertCount > 0 && (
                          <span className="rounded-full bg-[#fff7ed] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#c7740a]">
                            {unreadAlertCount} new
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleMarkAllAlertsRead}
                        className="cursor-pointer text-[11px] font-medium text-[#d97706] hover:underline"
                      >
                        Read all
                      </button>
                    </div>

                    <div className="max-h-72 divide-y divide-[#f2f2f2] overflow-y-auto py-1">
                      {alerts.map((al) => (
                        <button
                          key={al.id}
                          type="button"
                          onClick={() => {
                            setAlerts((prev) =>
                              prev.map((item) =>
                                item.id === al.id
                                  ? { ...item, unread: false }
                                  : item
                              )
                            );
                            setNotifMenuOpen(false);
                            setTab("alerts");
                          }}
                          className="flex w-full cursor-pointer items-start gap-2.5 py-3 text-left transition-colors hover:bg-[#fafafa] rounded-xl px-1.5"
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              al.unread ? "bg-[#e58e1a]" : "bg-[#d4d4d4]"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-semibold text-[#6e6e6e]">
                                {al.kind}
                              </span>
                              <span className="font-mono text-[10px] text-[#8c8c8c]">
                                {al.time}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs font-semibold text-[#111111]">
                              {al.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-[#6e6e6e]">
                              {al.body}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="border-t border-[#f0f0f0] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          handleMarkAllAlertsRead();
                          setNotifMenuOpen(false);
                          setTab("alerts");
                        }}
                        className="w-full cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
                      >
                        Read All &amp; View Full Inbox
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
            <Link
              href="/barber"
              className="rounded-full border border-[#e5e5e5] bg-white px-3 py-1.5 text-[11px] font-medium text-[#525252] transition-colors hover:border-[#111111] hover:text-[#111111]"
            >
              Barber UI
            </Link>
            <Link
              href="/admin"
              className="hidden rounded-full border border-[#e5e5e5] bg-white px-3 py-1.5 text-[11px] font-medium text-[#525252] transition-colors hover:border-[#111111] hover:text-[#111111] sm:inline-flex"
            >
              Admin
            </Link>
            <Link
              href="/"
              className="rounded-full bg-[#111111] px-3.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#262626]"
            >
              Website
            </Link>
          </div>
        </div>
      </header>

      {/* Responsive Container: Centered single-column on mobile, 12-col split app on desktop */}
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-6 px-4 pt-4 md:px-8 md:pt-8 lg:grid-cols-12">
        {/* LEFT COLUMN (Digital QR Wallet Card — shown only on Stats / overview tab) */}
        <aside
          className={
            tab === "overview"
              ? "space-y-4 lg:col-span-5 xl:col-span-4"
              : "hidden"
          }
        >
          <div className="overflow-hidden rounded-3xl bg-[#111111] p-6 text-white shadow-lg">
            {/* Greeting + Customer Badge */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={customerName}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-white/30"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xs font-bold text-[#111111]">
                    {initials}
                  </span>
                )}
                <div>
                  <p className="text-[11px] text-white/60">Good afternoon,</p>
                  <p className="text-sm font-semibold tracking-tight">
                    {customerName}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] text-white/90">
                {customerCode}
              </span>
            </div>

            {/* Balance + Circular Progress Ring */}
            <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <div>
                <p className="text-xs text-white/65">Loyalty Balance</p>
                <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-white">
                  {points}{" "}
                  <span className="text-sm font-normal text-white/60">pts</span>
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#f59e0b]">
                  {points >= 50
                    ? "50% Reward Ready to Redeem"
                    : `${50 - points} pts to 50% off`}
                </p>
              </div>

              {/* SVG Progress Ring */}
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="#e58e1a"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <span className="absolute font-mono text-xs font-semibold text-white">
                  {progressPct}%
                </span>
              </div>
            </div>

            {/* 4 Quick Action Buttons (Crisp SVG Icons) */}
            <div className="mt-5 grid grid-cols-4 gap-2 text-center">
              {[
                {
                  label: "QR Card",
                  icon: <QrCodeIcon className="h-4 w-4" />,
                  onClick: () => setQrModalOpen((p) => !p),
                },
                {
                  label: "Book",
                  icon: <CalendarIcon className="h-4 w-4" />,
                  onClick: () => setTab("book"),
                },
                {
                  label: "Rewards",
                  icon: <AwardIcon className="h-4 w-4" />,
                  onClick: () => setTab("points"),
                },
                {
                  label: "Review",
                  icon: <MessageSquareIcon className="h-4 w-4" />,
                  onClick: () => setTab("feedback"),
                },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.onClick}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl py-2 text-white/90 transition-colors hover:bg-white/10 active:scale-95"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                    {btn.icon}
                  </span>
                  <span className="text-[11px] font-medium">{btn.label}</span>
                </button>
              ))}
            </div>

            {/* Scannable QR Card (Always visible on desktop, toggleable on mobile) */}
            <div
              className={`mt-5 rounded-2xl bg-white p-4 text-center text-[#111111] ${
                qrModalOpen ? "block" : "hidden lg:block"
              }`}
            >
              <p className="font-mono text-[10px] font-medium tracking-wider text-[#6e6e6e] uppercase">
                Scan at Check-In · Digital &amp; Physical Card
              </p>
              <div className="mx-auto my-3 grid h-36 w-36 grid-cols-7 gap-1 rounded-xl border border-[#e5e5e5] bg-white p-3">
                {[
                  1, 1, 1, 0, 1, 1, 1,
                  1, 0, 1, 1, 1, 0, 1,
                  1, 1, 1, 0, 1, 1, 1,
                  0, 1, 0, 1, 0, 1, 0,
                  1, 1, 1, 1, 0, 1, 1,
                  1, 0, 1, 0, 1, 0, 1,
                  1, 1, 1, 0, 1, 1, 1,
                ].map((on, i) => (
                  <span
                    key={i}
                    className={`rounded-[2px] ${
                      on ? "bg-[#111111]" : "bg-[#efefef]"
                    }`}
                  />
                ))}
              </div>
              <p className="font-mono text-sm font-semibold text-[#111111]">
                {customerCode}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6e6e6e]">
                Expires Dec 2027 (12-mo inactivity rule)
              </p>
            </div>
          </div>

          {/* Sticky Desktop Rule Quick Reference */}
          <div className="hidden rounded-3xl border border-[#e5e5e5] bg-white p-5 lg:block">
            <h2 className="text-xs font-semibold tracking-wider text-[#6e6e6e] uppercase">
              Points Quick Summary
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs text-[#525252]">
              <li className="flex justify-between">
                <span>Spend Rate</span>
                <strong className="font-mono text-[#111111]">
                  1,000 MWK = 1 pt
                </strong>
              </li>
              <li className="flex justify-between">
                <span>50% Off Reward</span>
                <strong className="font-mono text-[#111111]">50 pts</strong>
              </li>
              <li className="flex justify-between">
                <span>Friend Registration</span>
                <strong className="font-mono text-[#111111]">+5 pts</strong>
              </li>
              <li className="flex justify-between">
                <span>Visit Feedback</span>
                <strong className="font-mono text-[#111111]">+5 pts</strong>
              </li>
            </ul>
          </div>
        </aside>

        {/* RIGHT COLUMN (Main Interactive Content) */}
        <main
          className={
            tab === "overview"
              ? "space-y-5 lg:col-span-7 xl:col-span-8"
              : "space-y-5 lg:col-span-12"
          }
        >
          {/* ================= DEFAULT TAB: DEDICATED QR CHECK-IN PASS (ZERO-SCROLL ON MOBILE) ================= */}
          {tab === "qr" && (
            <div className="flex min-h-[calc(100svh-165px)] flex-col items-center justify-center lg:min-h-0 lg:items-stretch">
              <div className="w-full max-w-sm rounded-3xl border border-[#e5e5e5] bg-white p-6 text-center shadow-sm lg:max-w-none lg:p-8">
                <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-3.5 text-left">
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-[#d97706] uppercase">
                      Digital Check-In Pass
                    </p>
                    <p className="text-sm font-semibold text-[#111111]">
                      {customerName}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#111111] px-3 py-1 font-mono text-xs font-semibold text-[#fbbf24]">
                    {points} pts
                  </span>
                </div>

                {/* Scannable QR Matrix */}
                <div className="mx-auto my-5 grid h-44 w-44 grid-cols-7 gap-1.5 rounded-2xl border border-[#e5e5e5] bg-white p-3.5 shadow-2xs">
                  {[
                    1, 1, 1, 0, 1, 1, 1,
                    1, 0, 1, 1, 1, 0, 1,
                    1, 1, 1, 0, 1, 1, 1,
                    0, 1, 0, 1, 0, 1, 0,
                    1, 1, 1, 1, 0, 1, 1,
                    1, 0, 1, 0, 1, 0, 1,
                    1, 1, 1, 0, 1, 1, 1,
                  ].map((on, i) => (
                    <span
                      key={i}
                      className={`rounded-[2px] ${
                        on ? "bg-[#111111]" : "bg-[#efefef]"
                      }`}
                    />
                  ))}
                </div>

                <p className="font-mono text-base font-bold tracking-wider text-[#111111]">
                  {customerCode}
                </p>
                <p className="mt-1 text-xs text-[#6e6e6e]">
                  Show this QR code to your barber at check-in.
                </p>
              </div>
            </div>
          )}

          {/* ================= TAB 2: OVERVIEW & STATS ================= */}
          {tab === "overview" && (
            <>
              {/* 2-Column Promos & Rules Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-3xl border border-[#e5e5e5] bg-white p-5">
                  <div>
                    <p className="text-xs font-medium text-[#6e6e6e]">
                      50-Point Reward (BR-02)
                    </p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                      50% OFF
                    </p>
                    <p className="mt-1 text-xs text-[#6e6e6e]">
                      Redeemable immediately with zero wait
                    </p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5f5f5] text-[#111111]">
                    <AwardIcon className="h-5 w-5" />
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-3xl border border-[#e5e5e5] bg-white p-5">
                  <div>
                    <p className="text-xs font-medium text-[#6e6e6e]">
                      Earn Bonus Points
                    </p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                      +5 pts
                    </p>
                    <p className="mt-1 text-xs text-[#6e6e6e]">
                      Per friend signup or private review
                    </p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fff7ed] text-[#e58e1a]">
                    <ShareIcon className="h-5 w-5" />
                  </span>
                </div>
              </div>

              {/* Upcoming Bookings Card */}
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5 md:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Upcoming Bookings
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("book")}
                    className="cursor-pointer text-xs font-medium text-[#111111] underline"
                  >
                    + Book Chair
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#111111] ring-1 ring-[#e5e5e5]">
                            <ScissorsIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#111111]">
                              {b.service}
                            </p>
                            <p className="truncate text-[11px] text-[#6e6e6e]">
                              {b.barber} · {b.slot}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium ${
                            b.status === "On My Way"
                              ? "bg-[#fffbeb] text-[#b45309]"
                              : b.status === "Cancelled"
                                ? "bg-[#efefef] text-[#6e6e6e]"
                                : "bg-[#111111] text-white"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>

                      {(b.status === "Confirmed" || b.status === "On My Way") && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-[#e5e5e5] pt-3">
                          {b.status === "Confirmed" && (
                            <button
                              type="button"
                              onClick={() => handleMarkComing(b)}
                              className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#d97706]"
                            >
                              I&apos;m Coming
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => triggerPhoneAlarm(b)}
                            className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-1 text-[10px] font-medium text-[#111111] hover:border-[#111111]"
                          >
                            Set Phone Alarm
                          </button>
                          {b.hoursUntil >= 3 && (
                            <button
                              type="button"
                              onClick={() => setCancelBookingTarget(b)}
                              className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-1 text-[10px] font-medium text-[#dc2626] hover:border-[#dc2626]"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 30-Day Cut History (Auto-expires after 30 days) */}
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5 md:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#111111]">
                        My Cut History (30-Day Window)
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f5f5f5] px-2.5 py-0.5 font-mono text-[10px] text-[#525252]">
                        <ClockIcon className="h-3 w-3" />
                        {expiredCutHistoryCount} older &gt;30d cleared
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#6e6e6e]">
                      Past style records remain visible for 30 days, then
                      automatically disappear.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCutHistoryDrawerOpen(true)}
                    className="cursor-pointer rounded-full border border-[#e5e5e5] px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111]"
                  >
                    Open Drawer ({activeCutHistory.length})
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeCutHistory.map((cut) => {
                    const daysLeft = CUT_RETENTION_DAYS - cut.daysAgo;
                    return (
                      <div
                        key={cut.id}
                        className="overflow-hidden rounded-2xl border border-[#e5e5e5] bg-[#fafafa]"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f2f2]">
                          <Image
                            src={cut.image}
                            alt={cut.title}
                            fill
                            sizes="180px"
                            className="object-cover object-[50%_28%]"
                          />
                        </div>
                        <div className="p-2.5">
                          <p className="truncate text-xs font-semibold text-[#111111]">
                            {cut.title}
                          </p>
                          <p className="truncate text-[10px] text-[#6e6e6e]">
                            {cut.barber} · {cut.dateLabel}
                          </p>
                          <p className="mt-1 font-mono text-[10px] font-medium text-[#e58e1a]">
                            Expires in {daysLeft}d
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Points History Ledger */}
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5 md:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Recent Points Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("points")}
                    className="cursor-pointer text-xs font-medium text-[#6e6e6e] hover:text-[#111111]"
                  >
                    View full ledger →
                  </button>
                </div>

                <div className="divide-y divide-[#f2f2f2]">
                  {ledger.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            item.delta > 0
                              ? "bg-[#111111] text-white"
                              : "bg-[#fff7ed] text-[#e58e1a]"
                          }`}
                        >
                          {item.delta > 0 ? (
                            <CheckCircleIcon className="h-4 w-4" />
                          ) : (
                            <AwardIcon className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#111111]">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] text-[#6e6e6e]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className={`font-mono text-xs font-semibold ${
                            item.delta > 0
                              ? "text-[#111111]"
                              : "text-[#e58e1a]"
                          }`}
                        >
                          {item.delta > 0 ? `+${item.delta}` : item.delta} pts
                        </p>
                        <p className="text-[10px] text-[#8c8c8c]">
                          {item.date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: POINTS, REWARDS & INVITE ================= */}
          {tab === "points" && (
            <div className="space-y-5">
              {/* Redeem Points & Rewards Catalog (LOY-04 / LOY-05) */}
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f0f0] pb-4">
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-[#d97706] uppercase">
                      Redeem Points (LOY-05)
                    </p>
                    <h2 className="mt-0.5 text-base font-semibold text-[#111111]">
                      Available Rewards &amp; Vouchers
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white">
                    <span>Balance:</span>
                    <span className="font-mono text-[#fbbf24]">{points} pts</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: "rew-50pct",
                      title: "50% Off One Service",
                      desc: "Apply at the counter on any VIP, Basic, or Treatment service.",
                      cost: 50,
                      code: "TIMO-50PCT",
                    },
                    {
                      id: "rew-facial",
                      title: "Free Facial Scrub Add-On",
                      desc: "Deep-cleansing hot towel scrub paired with your next cut.",
                      cost: 35,
                      code: "TIMO-SCRUB",
                    },
                    {
                      id: "rew-gift",
                      title: "MWK 5,000 Gift Voucher",
                      desc: "Shareable studio credit valid for cuts, wash, or treatments.",
                      cost: 60,
                      code: "TIMO-GIFT5K",
                    },
                  ].map((reward) => {
                    const eligible = points >= reward.cost;
                    return (
                      <div
                        key={reward.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#d97706]">
                              {reward.cost} pts
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                eligible
                                  ? "bg-[#111111] text-white"
                                  : "bg-[#ececec] text-[#6e6e6e]"
                              }`}
                            >
                              {eligible
                                ? "Ready"
                                : `Need ${reward.cost - points} more`}
                            </span>
                          </div>
                          <p className="mt-2 text-sm font-semibold text-[#111111]">
                            {reward.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#6e6e6e]">
                            {reward.desc}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={!eligible}
                          onClick={() => {
                            if (points < reward.cost) return;
                            setPoints((prev) => Math.max(0, prev - reward.cost));
                            setLedger((prev) => [
                              {
                                id: `l-${Date.now()}`,
                                date: "Today",
                                title: `Redeemed: ${reward.title}`,
                                subtitle: `Voucher ${reward.code} · Applied via Loyalty Portal (LOY-05)`,
                                delta: -reward.cost,
                              },
                              ...prev,
                            ]);
                            pushToast({
                              title: "Reward Redeemed",
                              message: `${reward.title} unlocked! Show code ${reward.code} at the counter.`,
                              tone: "gold",
                            });
                          }}
                          className="mt-4 w-full cursor-pointer rounded-xl bg-[#111111] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:bg-[#d4d4d4] disabled:text-[#737373]"
                        >
                          {eligible
                            ? `Redeem ${reward.cost} pts`
                            : `Locked (${reward.cost} pts)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Complete Points Rules Card */}
                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    How First Class Points Work
                  </h2>
                  <ul className="space-y-2.5 text-xs text-[#525252]">
                    <li className="flex justify-between gap-2 border-b border-[#f2f2f2] pb-2">
                      <span>Service Spend (BR-01)</span>
                      <strong className="font-mono text-[#111111]">
                        1,000 MWK = 1 pt
                      </strong>
                    </li>
                    <li className="flex justify-between gap-2 border-b border-[#f2f2f2] pb-2">
                      <span>50% Reward Cost (BR-02)</span>
                      <strong className="font-mono text-[#111111]">
                        50 pts (1 service)
                      </strong>
                    </li>
                    <li className="flex justify-between gap-2 border-b border-[#f2f2f2] pb-2">
                      <span>Friend Registration (BR-03)</span>
                      <strong className="font-mono text-[#111111]">
                        +5 pts
                      </strong>
                    </li>
                    <li className="flex justify-between gap-2 border-b border-[#f2f2f2] pb-2">
                      <span>Visit Feedback (BR-04)</span>
                      <strong className="font-mono text-[#111111]">
                        +5 pts
                      </strong>
                    </li>
                    <li className="flex justify-between gap-2">
                      <span>Expiry &amp; Wait (BR-05/11)</span>
                      <strong className="text-[#111111]">
                        12 mo · No wait
                      </strong>
                    </li>
                  </ul>
                </div>

                {/* Invite a Friend Card */}
                <div className="flex flex-col justify-between rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Invite a Friend (+5 pts)
                      </h2>
                      <span className="rounded-full bg-[#fff7ed] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#c7740a]">
                        2 Registered
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#6e6e6e]">
                      You earn <strong>5 points</strong> only once your friend
                      completes registration with a new phone number. Clicking
                      or sharing alone earns 0 points.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-[#fafafa] px-3 py-2 font-mono text-[11px] text-[#525252] ring-1 ring-[#ececec] truncate">
                      {inviteUrl}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyInvite}
                        className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e5e5e5] bg-white py-2.5 text-xs font-medium text-[#111111] hover:bg-[#fafafa]"
                      >
                        <CopyIcon className="h-3.5 w-3.5" />
                        <span>{copiedInvite ? "Copied!" : "Copy Link"}</span>
                      </button>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-[#111111] py-2.5 text-xs font-medium text-white hover:bg-[#262626]"
                      >
                        <ShareIcon className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full Ledger */}
              <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6">
                <h2 className="mb-3 text-sm font-semibold text-[#111111]">
                  Complete Points Ledger (LOY-02)
                </h2>
                <div className="divide-y divide-[#f2f2f2]">
                  {ledger.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#111111]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-[#6e6e6e]">
                          {item.subtitle}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className={`font-mono text-xs font-semibold ${
                            item.delta > 0
                              ? "text-[#111111]"
                              : "text-[#e58e1a]"
                          }`}
                        >
                          {item.delta > 0 ? `+${item.delta}` : item.delta} pts
                        </p>
                        <p className="text-[10px] text-[#8c8c8c]">
                          {item.date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: CART-STYLE BOOKINGS & DRAWER ================= */}
          {tab === "book" && (() => {
            const activeBookings = bookings.filter(
              (b) => b.status === "Confirmed" || b.status === "On My Way"
            );
            const pastBookings = bookings.filter(
              (b) => b.status !== "Confirmed" && b.status !== "On My Way"
            );

            return (
              <div className="space-y-5">
                {/* Cart-Style Header with Primary Create Booking CTA */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e5e5e5] bg-white p-5 sm:p-6">
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-[#d97706] uppercase">
                      TIMO First Class Chairs
                    </p>
                    <h2 className="mt-0.5 text-lg font-semibold text-[#111111]">
                      My Bookings ({bookings.length})
                    </h2>
                    <p className="text-xs text-[#6e6e6e]">
                      {activeBookings.length} active · {pastBookings.length} past ·
                      15-min slot hold · Free cancel up to 3 hrs before
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingReceipt(null);
                      setBookingDrawerOpen(true);
                    }}
                    className="w-full cursor-pointer rounded-xl bg-[#111111] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d97706] sm:w-auto"
                  >
                    + Create a Booking
                  </button>
                </div>

                {/* Confirmed Booking Receipt Banner */}
                {bookingReceipt && (
                  <div className="celebrate-pop rounded-3xl bg-[#111111] p-5 text-white">
                    <div className="rounded-2xl bg-white p-5 text-[#111111]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#d4d4d4] pb-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-white">
                            <CheckCircleIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-[#111111]">
                              Slot Confirmed · Ref #{bookingReceipt.ref}
                            </p>
                            <p className="text-[11px] text-[#6e6e6e]">
                              {bookingReceipt.service} · {bookingReceipt.slot}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#111111]">
                          MWK {bookingReceipt.amountMwk.toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-[#6e6e6e]">
                          Points earned on visit:{" "}
                          <strong className="font-mono text-[#e58e1a]">
                            +{Math.floor(bookingReceipt.amountMwk / 1000)} pts
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setBookingReceipt(null)}
                          className="cursor-pointer font-medium text-[#111111] underline"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Active & Past Bookings Cart List */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {/* Active Bookings */}
                  <div className="space-y-3 rounded-3xl border border-[#e5e5e5] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#111111]">
                        Active Bookings
                      </h3>
                      <span className="rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#fbbf24]">
                        {activeBookings.length}
                      </span>
                    </div>

                    {activeBookings.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#e5e5e5] bg-[#fafafa] p-6 text-center">
                        <p className="text-xs font-medium text-[#525252]">
                          No active chair bookings yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => setBookingDrawerOpen(true)}
                          className="mt-3 cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Create a Booking
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {activeBookings.map((b) => (
                          <div
                            key={b.id}
                            className="space-y-2.5 rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-xs font-semibold text-[#111111]">
                                  {b.service}
                                </p>
                                <p className="text-[11px] text-[#6e6e6e]">
                                  {b.slot} · MWK {b.amountMwk.toLocaleString()}
                                </p>
                              </div>
                              <span
                                className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-medium ${
                                  b.status === "On My Way"
                                    ? "bg-[#fffbeb] text-[#b45309]"
                                    : "bg-[#111111] text-white"
                                }`}
                              >
                                {b.status}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2 border-t border-[#ececec] pt-2.5">
                              {b.status === "Confirmed" && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkComing(b)}
                                  className="cursor-pointer rounded-lg bg-[#111111] px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-[#d97706]"
                                >
                                  I&apos;m Coming
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => triggerPhoneAlarm(b)}
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#111111] hover:border-[#111111]"
                              >
                                Set Phone Alarm
                              </button>
                              {b.hoursUntil >= 3 && (
                                <button
                                  type="button"
                                  onClick={() => setCancelBookingTarget(b)}
                                  className="cursor-pointer rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#dc2626] hover:border-[#dc2626]"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Past Bookings */}
                  <div className="space-y-3 rounded-3xl border border-[#e5e5e5] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#111111]">
                        Past Bookings
                      </h3>
                      <span className="rounded-full bg-[#f2f2f2] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#525252]">
                        {pastBookings.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {pastBookings.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#111111]">
                              {b.service}
                            </p>
                            <p className="text-[11px] text-[#6e6e6e]">
                              {b.slot} · MWK {b.amountMwk.toLocaleString()} · #{b.ref}
                            </p>
                          </div>
                          <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] font-medium text-[#525252] ring-1 ring-[#e5e5e5]">
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ================= TAB 4: PRIVATE ADMIN-ONLY FEEDBACK (GOOGLE REVIEW STYLE) ================= */}
          {tab === "feedback" && (
            <div className="space-y-4">
              {showPrivateNotice && (
                <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#e5e5e5] bg-[#fffbeb] p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#d97706] ring-1 ring-[#e5e5e5]">
                      <ShieldLockIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#111111]">
                        Private Admin-Only Review (FBK-04 / SEC-01)
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#525252]">
                        Visible strictly to the Shop Administrator—never public
                        or shown to barbers. Submitting credits{" "}
                        <strong>+5 points</strong> immediately.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPrivateNotice(false)}
                    aria-label="Dismiss privacy notice"
                    className="cursor-pointer rounded-lg p-1 text-[#6e6e6e] hover:bg-white hover:text-[#111111]"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
              )}

              {feedbackDone ? (
                <div className="celebrate-pop rounded-3xl border border-[#e5e5e5] bg-white p-8 text-center space-y-3">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-[#fbbc04]">
                    <CheckCircleIcon className="h-6 w-6" />
                  </span>
                  <h2 className="text-lg font-semibold text-[#111111]">
                    Thank you! +5 Points Credited
                  </h2>
                  <p className="text-xs text-[#6e6e6e]">
                    Your {feedbackRating}-star private review for{" "}
                    {feedbackBarber} was delivered directly to the Shop Admin.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitFeedback}
                  className="space-y-5 rounded-3xl border border-[#e5e5e5] bg-white p-6"
                >
                  {/* Google Review Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f0f0] pb-4">
                    <div className="flex items-center gap-3">
                      {avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarUrl}
                          alt={customerName}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                          {initials}
                        </span>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-[#111111]">
                          {customerName}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-[#6e6e6e]">
                          <ShieldLockIcon className="h-3 w-3 text-[#d97706]" />
                          <span>Private to Shop Admin · +5 pts reward</span>
                        </p>
                      </div>
                    </div>

                    {!showPrivateNotice && (
                      <button
                        type="button"
                        onClick={() => setShowPrivateNotice(true)}
                        className="cursor-pointer text-[11px] font-medium text-[#6e6e6e] hover:text-[#111111] underline"
                      >
                        Privacy info
                      </button>
                    )}
                  </div>

                  {/* Select Barber Who Served You */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-[#525252]">
                      Barber who served you
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {MASTER_BARBERS.map((barber) => {
                        const active = feedbackBarber === barber.name;
                        return (
                          <button
                            key={barber.id}
                            type="button"
                            onClick={() => setFeedbackBarber(barber.name)}
                            className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                              active
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-[#e5e5e5] bg-[#fafafa] text-[#111111] hover:border-[#111111]"
                            }`}
                          >
                            <p className="text-xs font-semibold">
                              {barber.name}
                            </p>
                            <p
                              className={`mt-0.5 text-[10px] ${
                                active ? "text-white/75" : "text-[#6e6e6e]"
                              }`}
                            >
                              {barber.role}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Google Review Style Inline Gold Stars */}
                  <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#fafafa] py-5">
                    <div
                      className="flex items-center gap-2 sm:gap-3"
                      onMouseLeave={() => setHoverRating(null)}
                    >
                      {[1, 2, 3, 4, 5].map((star) => {
                        const activeScore = hoverRating ?? feedbackRating;
                        const filled = star <= activeScore;
                        return (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFeedbackRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            aria-label={`Rate ${star} stars`}
                            className="cursor-pointer p-1 transition-transform hover:scale-115 active:scale-95"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="h-9 w-9 sm:h-10 sm:w-10"
                              aria-hidden="true"
                            >
                              <path
                                d="M12 2.2l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.4 6.1 20.6l1.2-6.7L2.4 9.2l6.7-.9L12 2.2z"
                                fill={filled ? "#fbbc04" : "#e5e5e5"}
                                stroke={filled ? "#f59e0b" : "#d4d4d4"}
                                strokeWidth="1"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        );
                      })}
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#b45309]">
                      {STAR_LABELS[hoverRating ?? feedbackRating]} (
                      {hoverRating ?? feedbackRating}/5)
                    </span>
                  </div>

                  {/* Google Review Style Highlight Chips */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#525252]">
                      What stood out?
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {REVIEW_HIGHLIGHTS.map((chip) => {
                        const picked = selectedHighlights.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => toggleHighlight(chip)}
                            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                              picked
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-[#e5e5e5] bg-white text-[#525252] hover:border-[#111111]"
                            }`}
                          >
                            {picked ? "✓ " : "+ "}
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="fb-note"
                      className="text-xs font-medium text-[#111111]"
                    >
                      Share details of your experience (Optional)
                    </label>
                    <textarea
                      id="fb-note"
                      rows={3}
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      placeholder="Share details of your cut, hygiene, and service at TIMO FIRST CLASS..."
                      className="w-full rounded-2xl border border-[#e5e5e5] bg-white p-3.5 text-xs focus:border-[#111111] focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d97706] sm:w-auto"
                    >
                      Post Private Review &amp; Claim +5 Points
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ================= TAB 5: ALERTS, PROMOS & EXPIRY REMINDERS ================= */}
          {tab === "alerts" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#e5e5e5] bg-white p-6">
                <div>
                  <h1 className="text-base font-semibold text-[#111111]">
                    Notifications, Promotions &amp; Expiry Reminders
                  </h1>
                  <p className="text-xs text-[#6e6e6e]">
                    Delivered in-portal and by optional email only (PRM-03 ·
                    never SMS).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleMarkAllAlertsRead}
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                >
                  Mark All Read
                </button>
              </div>

              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-3xl border p-5 transition-colors ${
                      alert.unread
                        ? "border-[#111111] bg-white shadow-2xs"
                        : "border-[#e5e5e5] bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                          alert.kind === "Expiry Warning"
                            ? "bg-[#fff7ed] text-[#c7740a]"
                            : alert.kind === "Promotion"
                              ? "bg-[#111111] text-white"
                              : "bg-[#f2f2f2] text-[#111111]"
                        }`}
                      >
                        {alert.kind}
                      </span>
                      <span className="font-mono text-[10px] text-[#8c8c8c]">
                        {alert.time} · {alert.channel}
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-sm font-semibold text-[#111111]">
                      {alert.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                      {alert.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 6: PROFILE, PHOTO UPLOAD, 2FA & INVITED USERS ================= */}
          {tab === "profile" && (
            <>
              {/* MOBILE PROFILE HUB & DEDICATED SUB-PAGES (Hidden on lg+ desktop) */}
              <div className="space-y-4 lg:hidden">
                {profileSubPage === null ? (
                  <>
                    {/* Identity Header Summary */}
                    <div className="flex items-center gap-3.5 rounded-3xl border border-[#e5e5e5] bg-white p-5">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#111111] text-white ring-2 ring-[#e5e5e5]">
                        {avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={avatarUrl}
                            alt={customerName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-sm font-bold">
                            {initials}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-semibold text-[#111111]">
                          {customerName}
                        </p>
                        <p className="font-mono text-xs text-[#6e6e6e]">
                          +265 999 412 801 · {customerCode}
                        </p>
                      </div>
                    </div>

                    {/* 3 Action Card Buttons: Profile, Password Change, Referral */}
                    <div className="grid grid-cols-1 gap-3">
                      <button
                        type="button"
                        onClick={() => setProfileSubPage("profile")}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-3xl border border-[#e5e5e5] bg-white p-5 text-left transition-colors hover:border-[#111111]"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111111] text-white">
                            <UserIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#111111]">
                              Profile
                            </p>
                            <p className="text-xs text-[#6e6e6e]">
                              Edit photo, full name &amp; optional email
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-sm text-[#8c8c8c]">
                          →
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setProfileSubPage("password")}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-3xl border border-[#e5e5e5] bg-white p-5 text-left transition-colors hover:border-[#111111]"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111111] text-[#fbbf24]">
                            <BellIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#111111]">
                              Password Change
                            </p>
                            <p className="text-xs text-[#6e6e6e]">
                              Update 6-digit PIN, 2FA &amp; email preferences
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-sm text-[#8c8c8c]">
                          →
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setProfileSubPage("referral")}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-3xl border border-[#e5e5e5] bg-white p-5 text-left transition-colors hover:border-[#111111]"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fff7ed] text-[#d97706] ring-1 ring-[#fed7aa]">
                            <UsersIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#111111]">
                              Referral
                            </p>
                            <p className="text-xs text-[#6e6e6e]">
                              Share invite link (+5 pts) &amp; view joined friends
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-sm text-[#8c8c8c]">
                          →
                        </span>
                      </button>
                    </div>

                    {/* Profile-Relevant Stats Below (Past Cuts, Points, Visits) */}
                    <div className="rounded-3xl border border-[#e5e5e5] bg-white p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-[#111111]">
                          Your Grooming Stats
                        </h3>
                        <button
                          type="button"
                          onClick={() => setCutHistoryDrawerOpen(true)}
                          className="cursor-pointer text-xs font-semibold text-[#d97706] hover:underline"
                        >
                          View Past Cuts →
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 text-center">
                        <div className="rounded-2xl bg-[#fafafa] p-3 ring-1 ring-[#ececec]">
                          <p className="font-mono text-lg font-bold text-[#111111]">
                            {activeCutHistory.length}
                          </p>
                          <p className="text-[10px] text-[#6e6e6e]">
                            30d Cuts
                          </p>
                        </div>
                        <div className="rounded-2xl bg-[#fafafa] p-3 ring-1 ring-[#ececec]">
                          <p className="font-mono text-lg font-bold text-[#d97706]">
                            {points}
                          </p>
                          <p className="text-[10px] text-[#6e6e6e]">
                            Points
                          </p>
                        </div>
                        <div className="rounded-2xl bg-[#fafafa] p-3 ring-1 ring-[#ececec]">
                          <p className="font-mono text-lg font-bold text-[#111111]">
                            {bookings.length}
                          </p>
                          <p className="text-[10px] text-[#6e6e6e]">
                            Bookings
                          </p>
                        </div>
                      </div>

                      <div className="divide-y divide-[#f2f2f2]">
                        {activeCutHistory.slice(0, 3).map((cut) => (
                          <div
                            key={cut.id}
                            className="flex items-center justify-between py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[#111111]">
                                {cut.service}
                              </p>
                              <p className="text-[11px] text-[#6e6e6e]">
                                {cut.dateLabel} · {cut.barber}
                              </p>
                            </div>
                            <span className="font-mono text-xs font-semibold text-[#111111]">
                              MWK {cut.priceMwk.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mobile Log Out */}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full cursor-pointer rounded-2xl bg-[#111111] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-red-600"
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  /* DEDICATED FULL-PAGE SUB-PAGE (NO COMMON HEADER OR BOTTOM NAVBAR) */
                  <div className="space-y-5 pt-2">
                    <div className="flex items-center gap-3 border-b border-[#e5e5e5] pb-3.5">
                      <button
                        type="button"
                        onClick={() => setProfileSubPage(null)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-sm font-semibold text-[#111111]"
                        aria-label="Back to profile"
                      >
                        ←
                      </button>
                      <div>
                        <p className="font-mono text-[10px] font-semibold text-[#d97706] uppercase">
                          Account Settings
                        </p>
                        <h2 className="text-base font-semibold text-[#111111]">
                          {profileSubPage === "profile"
                            ? "Edit Profile"
                            : profileSubPage === "password"
                              ? "Password & Security"
                              : "Referrals & Invited Friends"}
                        </h2>
                      </div>
                    </div>

                    {profileSubPage === "profile" && (
                      <form
                        onSubmit={handleProfileSave}
                        className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#111111] text-white ring-2 ring-[#e5e5e5]">
                            {avatarUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={avatarUrl}
                                alt={customerName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-sm font-bold">
                                {initials}
                              </span>
                            )}
                          </div>
                          <div className="space-y-1.5">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 py-2 text-xs font-medium text-[#111111]">
                              <CameraIcon className="h-3.5 w-3.5" />
                              <span>Upload Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarUpload}
                                className="sr-only"
                              />
                            </label>
                            <p className="text-[11px] text-[#6e6e6e]">
                              JPG or PNG · Syncs with QR Wallet
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="m-prof-name"
                            className="text-xs font-medium text-[#525252]"
                          >
                            Full Name <span className="text-[#d97706]">*</span>
                          </label>
                          <input
                            id="m-prof-name"
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="m-prof-email"
                            className="text-xs font-medium text-[#525252]"
                          >
                            Optional Email
                          </label>
                          <input
                            id="m-prof-email"
                            type="email"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                          />
                        </div>

                        {profileSavedMsg && (
                          <p className="text-xs font-medium text-[#15803d]">
                            {profileSavedMsg}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white"
                        >
                          Save Profile Changes
                        </button>
                      </form>
                    )}

                    {profileSubPage === "password" && (
                      <form
                        onSubmit={handleChangePin}
                        className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-4"
                      >
                        <div
                          key={`mpin-${pinShake}`}
                          className={`space-y-3 ${pinShake ? "input-shake" : ""}`}
                        >
                          <input
                            type="password"
                            maxLength={6}
                            value={currentPin}
                            onChange={(e) => setCurrentPin(e.target.value)}
                            placeholder="Current 6-digit PIN"
                            aria-label="Current 6-digit PIN"
                            className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                          />
                          <input
                            type="password"
                            maxLength={6}
                            value={newPin}
                            onChange={(e) => setNewPin(e.target.value)}
                            placeholder="New 6-digit PIN"
                            aria-label="New 6-digit PIN"
                            className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                          />
                          <input
                            type="password"
                            maxLength={6}
                            value={confirmPin}
                            onChange={(e) => setConfirmPin(e.target.value)}
                            placeholder="Confirm new PIN"
                            aria-label="Confirm new PIN"
                            className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                          />
                        </div>
                        {pinMessage && (
                          <p className="text-xs font-medium text-[#111111]">
                            {pinMessage}
                          </p>
                        )}
                        <button
                          type="submit"
                          className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white"
                        >
                          Update PIN
                        </button>

                        <div className="flex items-center justify-between border-t border-[#f2f2f2] pt-3">
                          <div>
                            <p className="text-xs font-medium text-[#111111]">
                              Two-Factor Authentication (2FA)
                            </p>
                            <p className="text-[11px] text-[#6e6e6e]">
                              Email OTP on new devices
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={twoFactorEnabled}
                            onClick={() => setTwoFactorEnabled((p) => !p)}
                            className={`h-6 w-11 cursor-pointer rounded-full p-0.5 transition-colors ${
                              twoFactorEnabled ? "bg-[#111111]" : "bg-[#d4d4d4]"
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                                twoFactorEnabled ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center justify-between border-t border-[#f2f2f2] pt-3">
                          <div>
                            <p className="text-xs font-medium text-[#111111]">
                              Email Promotions
                            </p>
                            <p className="text-[11px] text-[#6e6e6e]">
                              Zero SMS marketing (BR-08)
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={emailPromos}
                            onClick={() => setEmailPromos((p) => !p)}
                            className={`h-6 w-11 cursor-pointer rounded-full p-0.5 transition-colors ${
                              emailPromos ? "bg-[#111111]" : "bg-[#d4d4d4]"
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                                emailPromos ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                        </div>
                      </form>
                    )}

                    {profileSubPage === "referral" && (
                      <div className="space-y-4">
                        <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3">
                          <h3 className="text-sm font-semibold text-[#111111]">
                            Share Your Invite Link (+5 pts)
                          </h3>
                          <p className="text-xs text-[#6e6e6e]">
                            Earn 5 points once your friend completes registration
                            with a new Malawian phone number.
                          </p>
                          <div className="rounded-xl bg-[#fafafa] px-3 py-2.5 font-mono text-[11px] text-[#525252] ring-1 ring-[#ececec] truncate">
                            {inviteUrl}
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={handleCopyInvite}
                              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e5e5e5] bg-white py-2.5 text-xs font-medium text-[#111111]"
                            >
                              <CopyIcon className="h-3.5 w-3.5" />
                              <span>{copiedInvite ? "Copied!" : "Copy Link"}</span>
                            </button>
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#111111] py-2.5 text-xs font-medium text-white"
                            >
                              <ShareIcon className="h-3.5 w-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>

                        <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-[#111111]">
                              Invited Users ({INVITED_USERS.length})
                            </h3>
                            <span className="font-mono text-[11px] font-semibold text-[#e58e1a]">
                              +10 pts earned
                            </span>
                          </div>
                          <div className="divide-y divide-[#f2f2f2]">
                            {INVITED_USERS.map((inv) => (
                              <div
                                key={inv.id}
                                className="flex items-center justify-between py-2.5 text-xs"
                              >
                                <div>
                                  <p className="font-semibold text-[#111111]">
                                    {inv.name}
                                  </p>
                                  <p className="font-mono text-[10px] text-[#6e6e6e]">
                                    {inv.phone} · {inv.date}
                                  </p>
                                </div>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                                    inv.status === "Registered"
                                      ? "bg-[#111111] text-white"
                                      : "bg-[#f2f2f2] text-[#6e6e6e]"
                                  }`}
                                >
                                  {inv.status === "Registered"
                                    ? `+${inv.points} pts`
                                    : "0 pts"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* DESKTOP PROFILE GRID (Unchanged on lg+) */}
              <div className="hidden gap-4 lg:grid lg:grid-cols-2">
                {/* Photo Upload + Name + Email */}
                <form
                  onSubmit={handleProfileSave}
                  className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-4"
                >
                <h2 className="text-sm font-semibold text-[#111111]">
                  Profile Photo &amp; Identity (REG-09)
                </h2>

                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#111111] text-white ring-2 ring-[#e5e5e5]">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt={customerName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm font-bold">
                        {initials}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]">
                      <CameraIcon className="h-3.5 w-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="sr-only"
                      />
                    </label>
                    <p className="text-[11px] text-[#6e6e6e]">
                      JPG or PNG · Syncs with QR Wallet
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-name"
                    className="text-xs font-medium text-[#525252]"
                  >
                    Full Name <span className="text-[#d97706]">*</span>
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prof-email"
                    className="text-xs font-medium text-[#525252]"
                  >
                    Optional Email (notices &amp; expiry warnings)
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                  />
                </div>

                <div className="flex items-center justify-between text-xs border-t border-[#f2f2f2] pt-3">
                  <span className="text-[#6e6e6e]">Phone · Code</span>
                  <span className="font-mono font-medium text-[#111111]">
                    +265 999 412 801 · {customerCode}
                  </span>
                </div>

                {profileSavedMsg && (
                  <p className="text-xs font-medium text-[#15803d]">
                    {profileSavedMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
                >
                  Save Profile Changes
                </button>
              </form>

              {/* Change PIN / Password + 2FA + Email Marketing Prefs */}
              <div className="space-y-4">
                <form
                  onSubmit={handleChangePin}
                  className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3"
                >
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Change 6-Digit PIN &amp; 2FA (REG-09 / SEC)
                  </h2>
                  <div
                    key={`pin-${pinShake}`}
                    className={`grid grid-cols-1 gap-2.5 sm:grid-cols-3 ${
                      pinShake ? "input-shake" : ""
                    }`}
                  >
                    <input
                      type="password"
                      maxLength={6}
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                      placeholder="Current PIN"
                      aria-label="Current PIN"
                      className="h-10 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                    />
                    <input
                      type="password"
                      maxLength={6}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="New 6-digit PIN"
                      aria-label="New 6-digit PIN"
                      className="h-10 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                    />
                    <input
                      type="password"
                      maxLength={6}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="Confirm PIN"
                      aria-label="Confirm PIN"
                      className="h-10 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                    />
                  </div>
                  {pinMessage && (
                    <p className="text-xs font-medium text-[#111111]">
                      {pinMessage}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-xl border border-[#111111] bg-white py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
                  >
                    Update PIN
                  </button>

                  <div className="mt-2 flex items-center justify-between border-t border-[#f2f2f2] pt-3">
                    <div>
                      <p className="text-xs font-medium text-[#111111]">
                        Two-Factor Authentication (2FA)
                      </p>
                      <p className="text-[11px] text-[#6e6e6e]">
                        Require Email OTP on unfamiliar devices
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={twoFactorEnabled}
                      onClick={() => setTwoFactorEnabled((p) => !p)}
                      className={`h-6 w-11 cursor-pointer rounded-full p-0.5 transition-colors ${
                        twoFactorEnabled ? "bg-[#111111]" : "bg-[#d4d4d4]"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                          twoFactorEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#f2f2f2] pt-3">
                    <div>
                      <p className="text-xs font-medium text-[#111111]">
                        Email Promotions (BR-08 / PRM-05)
                      </p>
                      <p className="text-[11px] text-[#6e6e6e]">
                        Phone numbers are never used for SMS marketing.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={emailPromos}
                      onClick={() => setEmailPromos((p) => !p)}
                      className={`h-6 w-11 cursor-pointer rounded-full p-0.5 transition-colors ${
                        emailPromos ? "bg-[#111111]" : "bg-[#d4d4d4]"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                          emailPromos ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </form>

                {/* Invited Users Tracker (REF-08) */}
                <div className="rounded-3xl border border-[#e5e5e5] bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UsersIcon className="h-4 w-4 text-[#111111]" />
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Invited Users (REF-08)
                      </h2>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#e58e1a]">
                      2 / 3 Joined (+10 pts)
                    </span>
                  </div>
                  <div className="divide-y divide-[#f2f2f2]">
                    {INVITED_USERS.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#111111]">
                            {inv.name}
                          </p>
                          <p className="font-mono text-[10px] text-[#6e6e6e]">
                            {inv.phone} · {inv.date}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            inv.status === "Registered"
                              ? "bg-[#111111] text-white"
                              : "bg-[#f2f2f2] text-[#6e6e6e]"
                          }`}
                        >
                          {inv.status === "Registered"
                            ? `+${inv.points} pts`
                            : "0 pts (Clicked)"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Account Session / Log Out (Desktop inside Profile) */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e5e5e5] bg-white p-6 lg:col-span-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Account Session
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6e6e6e]">
                    Sign out of your customer loyalty portal on this device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full cursor-pointer rounded-xl bg-[#111111] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-600 sm:w-auto"
                >
                  Log Out
                </button>
              </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Centered Full-Width Mobile Bottom Navigation Dock (Hidden on lg+ desktop and inside Profile sub-pages) */}
      <nav
        aria-label="Customer mobile navigation"
        className={`fixed right-0 bottom-0 left-0 z-40 border-t border-[#e5e5e5] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden ${
          profileSubPage ? "hidden" : ""
        }`}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center py-2 text-center">
          <button
            type="button"
            onClick={() => setTab("overview")}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 text-[10px] font-medium ${
              tab === "overview" ? "text-[#111111]" : "text-[#8c8c8c]"
            }`}
          >
            <HomeIcon className="h-5 w-5" />
            <span>Stats</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("points")}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 text-[10px] font-medium ${
              tab === "points" ? "text-[#111111]" : "text-[#8c8c8c]"
            }`}
          >
            <AwardIcon className="h-5 w-5" />
            <span>Points</span>
          </button>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setTab("qr")}
              aria-label="QR Check-In Pass"
              className={`-mt-6 flex h-13 w-13 cursor-pointer items-center justify-center rounded-full shadow-lg ring-4 ring-white transition-transform active:scale-95 ${
                tab === "qr"
                  ? "bg-[#e58e1a] text-white"
                  : "bg-[#111111] text-white"
              }`}
            >
              <QrCodeIcon className="h-5 w-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTab("book")}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 text-[10px] font-medium ${
              tab === "book" ? "text-[#111111]" : "text-[#8c8c8c]"
            }`}
          >
            <CalendarIcon className="h-5 w-5" />
            <span>Book</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("profile")}
            className={`flex cursor-pointer flex-col items-center gap-1 py-1 text-[10px] font-medium ${
              tab === "profile" || tab === "feedback" || tab === "alerts"
                ? "text-[#111111]"
                : "text-[#8c8c8c]"
            }`}
          >
            <UserIcon className="h-5 w-5" />
            <span>Profile</span>
          </button>
        </div>
      </nav>

      {/* Slide-Over Drawer: Create a Booking */}
      {bookingDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl">
            <form onSubmit={handleOnlineBook} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold text-[#d97706] uppercase">
                    TIMO First Class Studio
                  </p>
                  <h3 className="text-base font-semibold text-[#111111]">
                    Create a Booking
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingDrawerOpen(false)}
                  aria-label="Close booking drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  ×
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-cust-svc"
                  className="text-xs font-medium text-[#111111]"
                >
                  Service
                </label>
                <select
                  id="drawer-cust-svc"
                  value={bookService}
                  onChange={(e) => setBookService(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-sm"
                >
                  {SERVICE_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.title}>
                      {pkg.title} — {pkg.price}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs text-[#525252]">
                <p className="font-semibold text-[#111111]">
                  Studio-Wide Chair Assignment
                </p>
                <p className="mt-0.5 text-[11px] text-[#6e6e6e]">
                  Your slot is assigned to the next open TIMO First Class
                  chair for balanced queues and zero extra wait.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-cust-date"
                  className="text-xs font-medium text-[#111111]"
                >
                  Preferred Date
                </label>
                <input
                  id="drawer-cust-date"
                  type="date"
                  value={bookDate}
                  onChange={(e) => setBookDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>

              {/* Quick Time Pills + Stopwatch Drum-Wheel */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#111111]">
                    Time Slot (7AM – 8PM)
                  </p>
                  <span className="rounded-full bg-[#fff7ed] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#c7740a]">
                    Selected: {bookSlot}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        const [hh, mm] = slot.split(":");
                        selectWheelTime(hh, mm);
                      }}
                      className={`cursor-pointer rounded-xl py-2 font-mono text-xs font-medium transition-colors ${
                        bookSlot === slot
                          ? "bg-[#111111] text-white"
                          : "border border-[#e5e5e5] bg-[#fafafa] text-[#525252] hover:border-[#111111]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-3">
                  <div className="relative mx-auto grid max-w-[240px] grid-cols-2 gap-3 rounded-2xl bg-white p-2 ring-1 ring-[#ececec]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-2 top-1/2 h-9 -translate-y-1/2 rounded-xl border-y border-[#e58e1a]/50 bg-[#fffbeb]/60"
                    />
                    <div
                      ref={hourWheelRef}
                      onScroll={(e) => {
                        const idx = Math.round(e.currentTarget.scrollTop / 36);
                        const nextH =
                          WHEEL_HOURS[
                            Math.max(0, Math.min(WHEEL_HOURS.length - 1, idx))
                          ];
                        if (nextH && nextH !== bookHour) {
                          setBookSlot(`${nextH}:${bookMinute}`);
                        }
                      }}
                      className="relative z-10 h-[108px] snap-y snap-mandatory overflow-y-auto py-9 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      aria-label="Hour wheel"
                    >
                      {WHEEL_HOURS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => selectWheelTime(h, bookMinute)}
                          className={`flex h-9 w-full snap-center cursor-pointer items-center justify-center font-mono text-sm ${
                            bookHour === h
                              ? "font-bold text-[#111111] scale-110"
                              : "text-[#8c8c8c]"
                          }`}
                        >
                          {h} hr
                        </button>
                      ))}
                    </div>
                    <div
                      ref={minuteWheelRef}
                      onScroll={(e) => {
                        const idx = Math.round(e.currentTarget.scrollTop / 36);
                        const nextM =
                          WHEEL_MINUTES[
                            Math.max(0, Math.min(WHEEL_MINUTES.length - 1, idx))
                          ];
                        if (nextM && nextM !== bookMinute) {
                          setBookSlot(`${bookHour}:${nextM}`);
                        }
                      }}
                      className="relative z-10 h-[108px] snap-y snap-mandatory overflow-y-auto py-9 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      aria-label="Minute wheel"
                    >
                      {WHEEL_MINUTES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => selectWheelTime(bookHour, m)}
                          className={`flex h-9 w-full snap-center cursor-pointer items-center justify-center font-mono text-sm ${
                            bookMinute === m
                              ? "font-bold text-[#111111] scale-110"
                              : "text-[#8c8c8c]"
                          }`}
                        >
                          :{m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-[#111111] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#d97706]"
              >
                Create Booking · Pay MWK {bookPriceMwk.toLocaleString()}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Slide-Over Drawer: 30-Day Cut History */}
      {cutHistoryDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    30-Day Cut History Drawer
                  </h3>
                  <p className="text-xs text-[#6e6e6e]">
                    {activeCutHistory.length} active cuts ·{" "}
                    {expiredCutHistoryCount} older cuts (&gt;30d) removed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCutHistoryDrawerOpen(false)}
                  aria-label="Close cut history drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                {activeCutHistory.map((cut) => (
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
                        {cut.title}
                      </p>
                      <p className="truncate text-[11px] text-[#6e6e6e]">
                        {cut.service} · {cut.barber}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#e58e1a]">
                        {cut.dateLabel} · Auto-clears in{" "}
                        {CUT_RETENTION_DAYS - cut.daysAgo} days
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#111111]">
                      MWK {cut.priceMwk.toLocaleString()}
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
              Close History
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Cancel Booking */}
      {cancelBookingTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#e5e5e5] bg-white p-6 shadow-2xl">
            <h3 className="text-sm font-semibold text-[#111111]">
              Cancel Booking &amp; Refund?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#6e6e6e]">
              Cancel <strong>{cancelBookingTarget.service}</strong> with{" "}
              {cancelBookingTarget.barber} ({cancelBookingTarget.slot})? Because
              your slot is more than 3 hours away,{" "}
              <strong>
                MWK {cancelBookingTarget.amountMwk.toLocaleString()}
              </strong>{" "}
              will be refunded in full (BR-12).
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelBookingTarget(null)}
                className="cursor-pointer rounded-xl border border-[#e5e5e5] px-4 py-2 text-xs font-medium text-[#525252]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={confirmCancelBooking}
                className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Top-Right 5s Auto-Dismiss Toast Notifications & Booking Alarms */}
      <TopRightToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
