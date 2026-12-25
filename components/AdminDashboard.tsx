"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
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
import { GALLERY_ITEMS, MASTER_BARBERS, SITE_INFO, type GalleryItem } from "@/lib/barbershop-data";
import {
  TopRightToastStack,
  type TopRightToastItem,
} from "./TopRightToast";
import { PaginationBar } from "./PaginationBar";
import {
  AlertTriangleIcon,
  BarChartIcon,
  BellIcon,
  CalendarIcon,
  CameraIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  DownloadIcon,
  FileTextIcon,
  HomeIcon,
  MenuIcon,
  QrCodeIcon,
  ScissorsIcon,
  ShieldLockIcon,
  TagIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from "./PortalIcons";

type SectionId =
  | "dashboard"
  | "bookings"
  | "customers"
  | "staff"
  | "content"
  | "promotions"
  | "finance"
  | "reports"
  | "audit"
  | "profile";

type ReportId =
  | "sales"
  | "financial"
  | "commission"
  | "payments"
  | "loyalty";

interface ConfirmModalState {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "default" | "warning";
  onConfirm: () => void;
}

interface AlertModalState {
  title: string;
  description: string;
  tone: "success" | "warning";
}

const NAV_ITEMS: { id: SectionId; label: string; icon: ReactNode }[] = [
  { id: "dashboard", label: "Overview", icon: <HomeIcon className="h-4 w-4" /> },
  {
    id: "bookings",
    label: "Bookings",
    icon: <CalendarIcon className="h-4 w-4" />,
  },
  {
    id: "customers",
    label: "Customers & QR",
    icon: <QrCodeIcon className="h-4 w-4" />,
  },
  {
    id: "staff",
    label: "Staff & 5%",
    icon: <UsersIcon className="h-4 w-4" />,
  },
  {
    id: "content",
    label: "Store & Content",
    icon: <ScissorsIcon className="h-4 w-4" />,
  },
  {
    id: "promotions",
    label: "Promotions & Reviews",
    icon: <TagIcon className="h-4 w-4" />,
  },
  {
    id: "finance",
    label: "Expenses & Stock",
    icon: <WalletIcon className="h-4 w-4" />,
  },
  {
    id: "reports",
    label: "Reports",
    icon: <FileTextIcon className="h-4 w-4" />,
  },
  {
    id: "audit",
    label: "Audit Log",
    icon: <ShieldLockIcon className="h-4 w-4" />,
  },
  {
    id: "profile",
    label: "My Profile",
    icon: <UserIcon className="h-4 w-4" />,
  },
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
    barber: "Timo Banda",
    meta: "VIP Chair · 68%",
    pill: "VIP Cut · Chisomo B.",
    left: "26%",
    width: "34%",
    initials: ["TB", "CB"],
  },
  {
    barber: "Kondwani Phiri",
    meta: "Fade Chair · 45%",
    pill: "Cut and Wash · Yamikani C.",
    left: "36%",
    width: "30%",
    initials: ["KP", "YC"],
  },
  {
    barber: "Yamikani Chirwa",
    meta: "Treatment · 20%",
    pill: "Facial Treatment · Kondwani P.",
    left: "44%",
    width: "26%",
    initials: ["YC", "KP"],
  },
  {
    barber: "Tadala Gondwe",
    meta: "Front Desk · 60%",
    pill: "QR Card Issuance & Check-in",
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
  const router = useRouter();
  const [section, setSection] = useState<SectionId>("dashboard");
  const [sectionRestored, setSectionRestored] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifReadIds, setNotifReadIds] = useState<string[]>([]);

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem("timo_admin_section");
      window.localStorage.removeItem("timo_admin_section");
      window.sessionStorage.removeItem("timo_auth_return");
    } catch {
      // ignore
    }
    router.push("/signup?mode=signin");
  };

  useEffect(() => {
    try {
      const valid = NAV_ITEMS.map((item) => item.id);
      const hashSec = window.location.hash.replace("#", "") as SectionId;
      const saved =
        (valid.includes(hashSec) ? hashSec : null) ??
        (window.sessionStorage.getItem("timo_admin_section") as SectionId | null) ??
        (window.localStorage.getItem("timo_admin_section") as SectionId | null);
      if (saved && valid.includes(saved)) {
        setSection(saved);
      }
    } catch {
      // ignore storage errors
    } finally {
      setSectionRestored(true);
    }
  }, []);

  useEffect(() => {
    if (!sectionRestored) return;
    try {
      window.sessionStorage.setItem("timo_admin_section", section);
      window.localStorage.setItem("timo_admin_section", section);
      window.history.replaceState(null, "", `#${section}`);
    } catch {
      // ignore
    }
  }, [section, sectionRestored]);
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
  const [reportPeriod, setReportPeriod] = useState<
    "Dec 2026" | "Last 7 Days" | "Q4 2026"
  >("Dec 2026");
  const [activeReportTab, setActiveReportTab] = useState<ReportId>("sales");
  const [reportCategoryFilter, setReportCategoryFilter] =
    useState<string>("All");
  const [reportSearch, setReportSearch] = useState<string>("");

  // Modals & Drawers
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(
    null
  );
  const [alertModal, setAlertModal] = useState<AlertModalState | null>(null);
  const [toasts, setToasts] = useState<TopRightToastItem[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushAdminToast = (
    title: string,
    message: string,
    tone: TopRightToastItem["tone"] = "gold"
  ) => {
    const id = `atoast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, title, message, tone }, ...prev].slice(0, 3));
  };
  const [selectedCustomer, setSelectedCustomer] =
    useState<AdminCustomer | null>(null);
  const [previewReport, setPreviewReport] = useState<ReportId | null>(null);
  const [addStaffDrawerOpen, setAddStaffDrawerOpen] = useState(false);
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);

  // Form states
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newServiceCategory, setNewServiceCategory] = useState<
    "Cuts & Styling" | "Treatments" | "New Package" | "Add-On" | "Gift Card"
  >("Cuts & Styling");
  const [newServiceDuration, setNewServiceDuration] = useState("45");
  const [catalogFilter, setCatalogFilter] = useState<string>("All");
  const [userMgmtTab, setUserMgmtTab] = useState<"customers" | "barbers">(
    "customers"
  );
  const ADMIN_PAGE_SIZE = 5;
  const [bookingsPage, setBookingsPage] = useState(1);
  const [bookingsViewMode, setBookingsViewMode] = useState<"list" | "calendar">(
    "calendar"
  );
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number>(22);
  const [customersPage, setCustomersPage] = useState(1);
  const [staffPage, setStaffPage] = useState(1);
  const [auditPage, setAuditPage] = useState(1);
  const [adminFieldErrors, setAdminFieldErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [adminShakeFields, setAdminShakeFields] = useState<
    Record<string, number>
  >({});

  const focusAndShakeAdminField = (
    errorsMap: Record<string, string | undefined>,
    orderedIds: string[]
  ) => {
    setAdminFieldErrors((prev) => ({ ...prev, ...errorsMap }));
    const nextShakes: Record<string, number> = {};
    for (const key of orderedIds) {
      if (errorsMap[key]) {
        nextShakes[key] = (adminShakeFields[key] ?? 0) + 1;
      }
    }
    setAdminShakeFields((prev) => ({ ...prev, ...nextShakes }));
    const firstInvalid = orderedIds.find((k) => Boolean(errorsMap[k]));
    if (firstInvalid) {
      const el = document.getElementById(firstInvalid);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return true;
    }
    return false;
  };
  const [newExpenseCat, setNewExpenseCat] = useState("Supplies & Blades");
  const [newExpenseNote, setNewExpenseNote] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState("");
  const [newPromoTitle, setNewPromoTitle] = useState("");
  const [newPromoAudience, setNewPromoAudience] = useState<
    "All Customers" | "Inactive 30+ Days"
  >("Inactive 30+ Days");
  const [newPromoDiscount, setNewPromoDiscount] = useState("20% OFF");
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<
    "Barber" | "Manager" | "Administrator"
  >("Barber");
  const [newStaffSpecialty, setNewStaffSpecialty] = useState(
    "VIP Cuts & Razor Lineups"
  );
  const [editingStaff, setEditingStaff] = useState<AdminStaff | null>(null);
  const [staffScheduleMap, setStaffScheduleMap] = useState<
    Record<string, { specialty: string; workingDays: string }>
  >({
    st1: { specialty: "Signature VIP & Hair Care", workingDays: "Mon – Sat" },
    st2: { specialty: "Skin Fades & Beard Sculpture", workingDays: "Mon – Sun" },
    st3: { specialty: "Facial Treatments & Conditioning", workingDays: "Tue – Sun" },
    st4: { specialty: "Front Desk & QR Cards", workingDays: "Mon – Fri" },
  });

  // Add / Edit Customer states
  const [addCustomerDrawerOpen, setAddCustomerDrawerOpen] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustCardType, setNewCustCardType] = useState<
    "Digital QR" | "Physical Card"
  >("Digital QR");
  const [newCustRefBarber, setNewCustRefBarber] = useState("");
  const [editCustName, setEditCustName] = useState("");
  const [editCustPhone, setEditCustPhone] = useState("");
  const [editCustRefBarber, setEditCustRefBarber] = useState("");

  // Store Content, Price List & Gallery states
  const [storeContent, setStoreContent] = useState({
    shopName: SITE_INFO.name,
    tagline: SITE_INFO.tagline,
    address: SITE_INFO.address,
    city: SITE_INFO.city,
    phone: SITE_INFO.phone,
    email: SITE_INFO.email,
    hoursLabel: "Mon – Sun: 7:00 AM – 8:00 PM",
    heroMessage:
      "Experience the difference in Grooming services—make a statement with your cut in a clean, welcoming atmosphere with Free WiFi & Spacious Parking.",
    aboutMessage:
      "From crisp VIP cuts and signature fades to soothing facial treatments and gentle kids cuts—every chair at TIMO FIRST CLASS delivers sharp, punctual craft.",
  });
  const [contentTab, setContentTab] = useState<
    "store" | "pricing" | "rules" | "gallery"
  >("store");
  const [serviceImages, setServiceImages] = useState<Record<string, string>>({
    s1: "/images/timo/vip-twist.webp",
    s2: "/images/timo/basic-cut-1.webp",
    s3: "/images/timo/cut-wash-1.webp",
    s4: "/images/timo/kids-fade.webp",
    s5: "/images/timo/facial-2.webp",
    s6: "/images/timo/conditioning-1.webp",
  });
  const [galleryItems, setGalleryItems] =
    useState<GalleryItem[]>(GALLERY_ITEMS);
  const [newGalleryTitle, setNewGalleryTitle] = useState("");
  const [newGalleryCategory, setNewGalleryCategory] = useState<
    GalleryItem["category"]
  >("VIP & Basic Cuts");
  const [newGalleryBarber, setNewGalleryBarber] = useState(
    MASTER_BARBERS[0].name
  );
  const [newGalleryImage, setNewGalleryImage] = useState(
    "/images/timo/vip-twist.webp"
  );
  const [newGalleryCaption, setNewGalleryCaption] = useState("");

  // Admin Profile state
  const [adminName, setAdminName] = useState("Timo Banda");
  const [adminRoleTitle, setAdminRoleTitle] = useState(
    "Shop Owner & Administrator"
  );
  const [adminPhone, setAdminPhone] = useState(SITE_INFO.phone);
  const [adminEmail, setAdminEmail] = useState(SITE_INFO.email);
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(null);
  const [adminTwoFactor, setAdminTwoFactor] = useState(true);
  const [adminIdleTimeout, setAdminIdleTimeout] = useState<15 | 30 | 60>(30);
  const [adminCurrPass, setAdminCurrPass] = useState("");
  const [adminNewPass, setAdminNewPass] = useState("");
  const [adminConfirmPass, setAdminConfirmPass] = useState("");

  const adminInitials = getInitials(adminName) || "TB";

  const handleAdminAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAdminAvatarUrl(reader.result);
        appendAudit("ADMIN_PHOTO_UPDATED", `${adminName} updated profile photo`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAdminProfile = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string | undefined> = {
      "adm-name":
        adminName.trim().length < 2
          ? "Admin full name must be at least 2 characters."
          : undefined,
      "adm-phone": !/^(?:\+?265|0)[\s-]?(?:88|99|98|31|21)\d{7}$|^[+\d\s().-]{9,}$/.test(
        adminPhone.trim()
      )
        ? "Enter a valid phone number (e.g. +265 997 029 155)."
        : undefined,
      "adm-email":
        adminEmail.trim().length > 0 &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail.trim())
          ? "Enter a valid email address or leave blank."
          : undefined,
    };
    if (focusAndShakeAdminField(errs, ["adm-name", "adm-phone", "adm-email"])) {
      return;
    }
    appendAudit(
      "ADMIN_PROFILE_UPDATED",
      `${adminName.trim()} (${adminPhone.trim()})`
    );
    setAlertModal({
      title: "Admin Profile Updated",
      description: `Saved details for ${adminName.trim()} and logged update to the Audit Log.`,
      tone: "success",
    });
  };

  const handleUpdateAdminPassword = (e: FormEvent) => {
    e.preventDefault();
    if (adminNewPass.length < 8) {
      setAlertModal({
        title: "Password Too Short",
        description: "New admin password must be at least 8 characters.",
        tone: "warning",
      });
      return;
    }
    if (adminNewPass !== adminConfirmPass) {
      setAlertModal({
        title: "Passwords Do Not Match",
        description: "Ensure the new password and confirmation match exactly.",
        tone: "warning",
      });
      return;
    }
    setAdminCurrPass("");
    setAdminNewPass("");
    setAdminConfirmPass("");
    appendAudit("ADMIN_PASSWORD_UPDATED", `${adminName} rotated login password`);
    setAlertModal({
      title: "Password Updated",
      description: "Your administrator password has been rotated securely.",
      tone: "success",
    });
  };

  const appendAudit = (action: string, record: string) => {
    setAuditLog((prev) => [
      {
        id: `au-${Date.now()}`,
        timestamp: "Just now",
        user: "Timo Banda (Admin)",
        action,
        record,
      },
      ...prev,
    ]);
    pushAdminToast(
      action.replace(/_/g, " "),
      record,
      action.includes("REMOVED") || action.includes("DEACTIVATED")
        ? "warning"
        : "gold"
    );
  };

  const totalMonthSales = staff.reduce((acc, s) => acc + s.monthSalesMwk, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amountMwk, 0);
  const totalCommissionCost = staff.reduce(
    (acc, s) =>
      acc + Math.round((s.monthSalesMwk * rules.commissionPercent) / 100),
    0
  );
  const totalOutflow = totalExpenses + totalCommissionCost;
  const netMonthResult = totalMonthSales - totalOutflow;
  const isOperatingInProfit = netMonthResult >= 0;
  const profitMarginPct =
    totalMonthSales > 0
      ? Math.round((netMonthResult / totalMonthSales) * 1000) / 10
      : 0;
  const totalVisits = services.reduce((acc, s) => acc + s.soldCount, 0);
  const totalGatewayFees = bookings.reduce(
    (acc, b) => acc + b.gatewayFeeMwk,
    0
  );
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
  const inactiveCustomersCount = customers.filter(
    (c) => c.inactiveDays >= 30
  ).length;

  const periodScale =
    reportPeriod === "Last 7 Days" ? 0.25 : reportPeriod === "Q4 2026" ? 2.8 : 1;
  const rq = reportSearch.trim().toLowerCase();

  const filteredReportServices = services.filter((s) => {
    const matchCat =
      reportCategoryFilter === "All" ||
      (reportCategoryFilter === "Active Only" && s.active) ||
      (reportCategoryFilter === "Off Only" && !s.active) ||
      s.category === reportCategoryFilter;
    const matchSearch =
      !rq ||
      s.name.toLowerCase().includes(rq) ||
      s.category.toLowerCase().includes(rq);
    return matchCat && matchSearch;
  });

  const filteredReportExpenses = expenses.filter((ex) => {
    const matchCat =
      reportCategoryFilter === "All" || ex.category === reportCategoryFilter;
    const matchSearch =
      !rq ||
      ex.category.toLowerCase().includes(rq) ||
      ex.note.toLowerCase().includes(rq);
    return matchCat && matchSearch;
  });

  const filteredReportStaff = staff.filter((s) => {
    const matchCat =
      reportCategoryFilter === "All" ||
      (reportCategoryFilter === "Active Only" && s.active) ||
      (reportCategoryFilter === "Unpaid Only" && !s.commissionPaid) ||
      (reportCategoryFilter === "Paid Only" && s.commissionPaid);
    const matchSearch =
      !rq ||
      s.name.toLowerCase().includes(rq) ||
      s.role.toLowerCase().includes(rq);
    return matchCat && matchSearch;
  });

  const filteredReportBookings = bookings.filter((b) => {
    const matchCat =
      reportCategoryFilter === "All" || b.status === reportCategoryFilter;
    const matchSearch =
      !rq ||
      b.customer.toLowerCase().includes(rq) ||
      b.barber.toLowerCase().includes(rq) ||
      b.service.toLowerCase().includes(rq) ||
      b.paymentRef.toLowerCase().includes(rq);
    return matchCat && matchSearch;
  });

  const filteredReportCustomers = customers.filter((c) => {
    const matchCat =
      reportCategoryFilter === "All" ||
      (reportCategoryFilter === "30d+ Inactive" && c.inactiveDays >= 30) ||
      (reportCategoryFilter === "Reward Ready (50+)" && c.points >= 50) ||
      c.cardType === reportCategoryFilter;
    const matchSearch =
      !rq ||
      c.name.toLowerCase().includes(rq) ||
      c.code.toLowerCase().includes(rq) ||
      (c.referringBarber?.toLowerCase().includes(rq) ?? false);
    return matchCat && matchSearch;
  });

  const downloadCsvRows = (
    filename: string,
    header: string[],
    rows: string[][]
  ) => {
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const requestExportReport = (reportId: ReportId, format: "CSV" | "PDF") => {
    const titles: Record<ReportId, string> = {
      sales: "Daily & Monthly Sales Report",
      financial: "Income vs Expenses Financial Statement",
      commission: "Barber 5% Commission Report",
      payments: "Online Checkout & Gateway Fees Report",
      loyalty: "Loyalty & Inactive Customers Report",
    };

    const rowCounts: Record<ReportId, number> = {
      sales: filteredReportServices.length,
      financial: filteredReportExpenses.length + 1,
      commission: filteredReportStaff.length,
      payments: filteredReportBookings.length,
      loyalty: filteredReportCustomers.length,
    };

    setConfirmModal({
      title: `Export Filtered ${format} Report`,
      description: `Download "${titles[reportId]}" (${rowCounts[reportId]} filtered rows · Period: ${reportPeriod}${reportCategoryFilter !== "All" ? ` · Filter: ${reportCategoryFilter}` : ""})?`,
      confirmLabel: `Download ${format}`,
      onConfirm: () => {
        const slugPeriod = reportPeriod.toLowerCase().replace(/\s+/g, "-");
        if (reportId === "commission") {
          downloadCsvRows(
            `timo-commission-${slugPeriod}.csv`,
            [
              "Staff",
              "Role",
              "Active",
              "Referred Clients",
              "Period Sales (MWK)",
              "Commission Rate (%)",
              "Commission (MWK)",
              "Paid",
            ],
            filteredReportStaff.map((s) => {
              const sales = Math.round(s.monthSalesMwk * periodScale);
              return [
                s.name,
                s.role,
                s.active ? "Yes" : "No",
                String(s.referredCustomers),
                String(sales),
                String(rules.commissionPercent),
                String(Math.round((sales * rules.commissionPercent) / 100)),
                s.commissionPaid ? "Paid" : "Unpaid",
              ];
            })
          );
        } else if (reportId === "financial") {
          const scaledSales = Math.round(totalMonthSales * periodScale);
          const scaledExpenses = filteredReportExpenses.reduce(
            (sum, ex) => sum + Math.round(ex.amountMwk * periodScale),
            0
          );
          downloadCsvRows(
            `timo-financial-${slugPeriod}.csv`,
            ["Type", "Category", "Note", "Date", "Amount (MWK)"],
            [
              [
                "Income",
                "Service Revenue",
                "Recorded visits & online bookings",
                reportPeriod,
                String(scaledSales),
              ],
              ...filteredReportExpenses.map((ex) => [
                "Expense",
                ex.category,
                ex.note,
                ex.date,
                `-${Math.round(ex.amountMwk * periodScale)}`,
              ]),
              [
                "Summary",
                "Net Result",
                "Income Minus Filtered Expenses",
                reportPeriod,
                String(scaledSales - scaledExpenses),
              ],
            ]
          );
        } else if (reportId === "payments") {
          downloadCsvRows(
            `timo-online-payments-${slugPeriod}.csv`,
            [
              "Reference",
              "Customer",
              "Barber",
              "Service",
              "Amount (MWK)",
              "Gateway Fee (MWK)",
              "Status",
            ],
            filteredReportBookings.map((b) => [
              b.paymentRef,
              b.customer,
              b.barber,
              b.service,
              String(b.amountMwk),
              String(b.gatewayFeeMwk),
              b.status,
            ])
          );
        } else if (reportId === "loyalty") {
          downloadCsvRows(
            `timo-loyalty-customers-${slugPeriod}.csv`,
            [
              "Code",
              "Customer",
              "Card Type",
              "Points",
              "Visits",
              "Inactive Days",
              "Referring Barber",
            ],
            filteredReportCustomers.map((c) => [
              c.code,
              c.name,
              c.cardType,
              String(c.points),
              String(c.visits),
              String(c.inactiveDays),
              c.referringBarber ?? "Direct",
            ])
          );
        } else {
          downloadCsvRows(
            `timo-sales-${slugPeriod}.csv`,
            [
              "Service",
              "Category",
              "Status",
              "Unit Price (MWK)",
              "Sold Count",
              "Revenue (MWK)",
            ],
            filteredReportServices.map((s) => {
              const cnt = Math.max(1, Math.round(s.soldCount * periodScale));
              return [
                s.name,
                s.category,
                s.active ? "Active" : "Off",
                String(s.priceMwk),
                String(cnt),
                String(s.priceMwk * cnt),
              ];
            })
          );
        }

        appendAudit(
          "REPORT_EXPORTED",
          `Exported ${format}: ${titles[reportId]} (${rowCounts[reportId]} rows · ${reportPeriod})`
        );
        setAlertModal({
          title: `${format} Report Ready`,
          description: `Exported ${rowCounts[reportId]} filtered rows for "${titles[reportId]}" (${reportPeriod}) and recorded in the Audit Log.`,
          tone: "success",
        });
      },
    });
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
    const errs: Record<string, string | undefined> = {
      "svc-name":
        newServiceName.trim().length < 2
          ? "Enter a service, package, or gift card name (min 2 chars)."
          : undefined,
      "svc-price":
        !price || price <= 0 ? "Enter a valid MWK price greater than 0." : undefined,
    };
    if (focusAndShakeAdminField(errs, ["svc-name", "svc-price"])) {
      return;
    }
    const item: AdminService = {
      id: `s-${Date.now()}`,
      name: newServiceName.trim(),
      category: newServiceCategory,
      priceMwk: price,
      durationMin:
        newServiceCategory === "Gift Card"
          ? 0
          : Number(newServiceDuration) || 45,
      active: true,
      soldCount: 0,
    };
    setServices((prev) => [item, ...prev]);
    appendAudit(
      "SERVICE_ADDED",
      `${item.category}: ${item.name} (${formatMwk(item.priceMwk)})`
    );
    setNewServiceName("");
    setNewServicePrice("");
    setNewServiceDuration("45");
    setAlertModal({
      title: `${newServiceCategory} Added`,
      description: `${item.name} (${formatMwk(item.priceMwk)}) is now live on the Public Website and Barber Counter.`,
      tone: "success",
    });
  };

  const adjustCustomerPoints = (id: string, delta: number) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextPts = Math.max(0, c.points + delta);
        const updated = { ...c, points: nextPts };
        if (selectedCustomer?.id === id) setSelectedCustomer(updated);
        appendAudit(
          "POINTS_ADJUSTED",
          `${c.name} (${c.code}): ${delta > 0 ? `+${delta}` : delta} pts -> ${nextPts} pts`
        );
        return updated;
      })
    );
  };

  const requestReplacementCard = (customer: AdminCustomer) => {
    setConfirmModal({
      title: "Issue Replacement QR Card",
      description: `Issuing a replacement Physical Card for ${customer.name} will permanently deactivate current code ${customer.code} while preserving their ${customer.points} points.`,
      confirmLabel: "Issue New Card",
      tone: "warning",
      onConfirm: () => {
        const newCode = `FCB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        setCustomers((prev) =>
          prev.map((c) => {
            if (c.id !== customer.id) return c;
            const updated: AdminCustomer = {
              ...c,
              code: newCode,
              cardType: "Physical Card",
            };
            if (selectedCustomer?.id === customer.id) {
              setSelectedCustomer(updated);
            }
            return updated;
          })
        );
        appendAudit(
          "CARD_REPLACED",
          `${customer.name}: old code ${customer.code} deactivated -> ${newCode}`
        );
        setAlertModal({
          title: "Replacement Card Issued",
          description: `Old code ${customer.code} is now disabled. Print new code ${newCode} for ${customer.name}.`,
          tone: "success",
        });
      },
    });
  };

  const requestToggleStaffActive = (member: AdminStaff) => {
    const next = !member.active;
    setConfirmModal({
      title: next ? "Reactivate Staff Account" : "Deactivate Staff Account",
      description: next
        ? `Allow ${member.name} (${member.role}) to sign in to the staff portal again?`
        : `Block sign-in for ${member.name}? All past sales (${formatMwk(member.monthSalesMwk)}) and commission logs remain preserved (MGT-01).`,
      confirmLabel: next ? "Reactivate" : "Deactivate",
      tone: next ? "default" : "warning",
      onConfirm: () => {
        setStaff((prev) =>
          prev.map((s) => (s.id === member.id ? { ...s, active: next } : s))
        );
        appendAudit(
          "STAFF_STATUS_CHANGED",
          `${member.name} ${next ? "reactivated" : "deactivated (history preserved)"}`
        );
      },
    });
  };

  const requestMarkCommissionPaid = (member: AdminStaff) => {
    const comm = Math.round(
      (member.monthSalesMwk * rules.commissionPercent) / 100
    );
    setConfirmModal({
      title: "Confirm Commission Settlement",
      description: `Mark ${formatMwk(comm)} (${rules.commissionPercent}% referral commission) as paid to ${member.name}?`,
      confirmLabel: "Mark as Paid",
      onConfirm: () => {
        setStaff((prev) =>
          prev.map((s) =>
            s.id === member.id ? { ...s, commissionPaid: true } : s
          )
        );
        appendAudit(
          "COMMISSION_PAID",
          `Marked ${member.name}'s ${rules.commissionPercent}% commission (${formatMwk(comm)}) as paid`
        );
        setAlertModal({
          title: "Commission Marked Paid",
          description: `${member.name}'s settlement of ${formatMwk(comm)} is recorded in the immutable Audit Log.`,
          tone: "success",
        });
      },
    });
  };

  const handleAddStaff = (e: FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim()) {
      setAlertModal({
        title: "Staff Name Required",
        description: "Enter a full name for the new staff account.",
        tone: "warning",
      });
      return;
    }
    const id = `st-${Date.now()}`;
    const created: AdminStaff = {
      id,
      name: newStaffName.trim(),
      role: newStaffRole,
      active: true,
      referredCustomers: 0,
      todaySalesMwk: 0,
      monthSalesMwk: 0,
      commissionPaid: true,
    };
    setStaff((prev) => [created, ...prev]);
    setStaffScheduleMap((prev) => ({
      ...prev,
      [id]: {
        specialty: newStaffSpecialty.trim() || "Signature Grooming",
        workingDays: "Mon – Sat",
      },
    }));
    appendAudit("STAFF_CREATED", `${created.name} added as ${created.role}`);
    setNewStaffName("");
    setAddStaffDrawerOpen(false);
    setAlertModal({
      title: "Staff Account Created",
      description: `${created.name} (${created.role}) can now sign in with a unique referral link and QR code.`,
      tone: "success",
    });
  };

  const handleSaveEditedStaff = (e: FormEvent) => {
    e.preventDefault();
    if (!editingStaff || !editingStaff.name.trim()) return;
    setStaff((prev) =>
      prev.map((s) => (s.id === editingStaff.id ? editingStaff : s))
    );
    appendAudit(
      "STAFF_UPDATED",
      `Updated ${editingStaff.name} (${editingStaff.role})`
    );
    const savedName = editingStaff.name;
    setEditingStaff(null);
    setAlertModal({
      title: "Staff Profile Updated",
      description: `Changes for ${savedName} are active across bookings and referrals.`,
      tone: "success",
    });
  };

  const openCustomerInspector = (c: AdminCustomer) => {
    setSelectedCustomer(c);
    setEditCustName(c.name);
    setEditCustPhone(c.phone);
    setEditCustRefBarber(c.referringBarber ?? "");
  };

  const handleSaveCustomerProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !editCustName.trim() || editCustPhone.trim().length < 7) {
      setAlertModal({
        title: "Name & Phone Required",
        description: "Customer full name and phone number are required (REG-01).",
        tone: "warning",
      });
      return;
    }
    const updated: AdminCustomer = {
      ...selectedCustomer,
      name: editCustName.trim(),
      phone: editCustPhone.trim(),
      referringBarber: editCustRefBarber || undefined,
    };
    setCustomers((prev) =>
      prev.map((c) => (c.id === selectedCustomer.id ? updated : c))
    );
    setSelectedCustomer(updated);
    appendAudit(
      "CUSTOMER_UPDATED",
      `Updated ${updated.name} (${updated.code}, ref: ${updated.referringBarber ?? "Direct"})`
    );
    setAlertModal({
      title: "Customer Profile Saved",
      description: `Updated details and referring barber for ${updated.name}.`,
      tone: "success",
    });
  };

  const handleAddCustomer = (e: FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || newCustPhone.trim().length < 7) {
      setAlertModal({
        title: "Name & Phone Required",
        description: "Enter customer full name and valid Malawian phone (REG-01).",
        tone: "warning",
      });
      return;
    }
    const normalizedNew = newCustPhone.replace(/\s+/g, "");
    const exists = customers.some(
      (c) => c.phone.replace(/\s+/g, "") === normalizedNew
    );
    if (exists) {
      setAlertModal({
        title: "Phone Already Registered (REG-05)",
        description:
          "Each phone number maps to one customer account and points balance.",
        tone: "warning",
      });
      return;
    }
    const code = `FCB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const created: AdminCustomer = {
      id: `c-${Date.now()}`,
      code,
      name: newCustName.trim(),
      phone: newCustPhone.trim(),
      email: newCustEmail.trim() || undefined,
      points: 0,
      visits: 0,
      lastVisit: "Just registered",
      inactiveDays: 0,
      cardType: newCustCardType,
      referringBarber: newCustRefBarber || undefined,
    };
    setCustomers((prev) => [created, ...prev]);
    appendAudit(
      "CUSTOMER_CREATED",
      `Added ${created.name} (${created.code}) · ${created.cardType}`
    );
    setNewCustName("");
    setNewCustPhone("");
    setNewCustEmail("");
    setNewCustRefBarber("");
    setAddCustomerDrawerOpen(false);
    setAlertModal({
      title: "Customer User Added",
      description: `${created.name} registered with QR code ${created.code}.`,
      tone: "success",
    });
  };

  const handleUpdateServicePrice = (id: string, nextPrice: number) => {
    if (nextPrice < 0) return;
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, priceMwk: nextPrice } : s))
    );
  };

  const handleSaveStoreContent = (e: FormEvent) => {
    e.preventDefault();
    appendAudit(
      "STORE_CONTENT_UPDATED",
      `Updated store details, hours (${storeContent.hoursLabel}), and public website messaging`
    );
    setAlertModal({
      title: "Store Content Published (CFG-05)",
      description:
        "Store details, tagline, price list, and public messages are synced with the website and portals.",
      tone: "success",
    });
  };

  const handleServiceImageUpload = (
    id: string,
    name: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setServiceImages((prev) => ({ ...prev, [id]: reader.result as string }));
        appendAudit("SERVICE_IMAGE_UPDATED", `Updated catalog photo for ${name}`);
        setAlertModal({
          title: "Catalog Image Updated",
          description: `Updated service photo for ${name}.`,
          tone: "success",
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGalleryPhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewGalleryImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddGalleryItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim()) {
      setAlertModal({
        title: "Gallery Title Required",
        description: "Provide a style or studio title before publishing.",
        tone: "warning",
      });
      return;
    }
    const created: GalleryItem = {
      id: `g-${Date.now()}`,
      title: newGalleryTitle.trim(),
      category: newGalleryCategory,
      barber: newGalleryBarber,
      image: newGalleryImage.trim() || "/images/timo/vip-twist.webp",
      aspect: "square",
      caption:
        newGalleryCaption.trim() ||
        `${newGalleryCategory} showcase at ${storeContent.shopName}.`,
    };
    setGalleryItems((prev) => [created, ...prev]);
    appendAudit("GALLERY_PHOTO_ADDED", `Added "${created.title}" to gallery`);
    setNewGalleryTitle("");
    setNewGalleryCaption("");
    setAlertModal({
      title: "Gallery Photo Added",
      description: `"${created.title}" is now visible in the public Gallery.`,
      tone: "success",
    });
  };

  const handleRemoveGalleryItem = (id: string, title: string) => {
    setConfirmModal({
      title: "Remove Gallery Photo",
      description: `Remove "${title}" from the public studio gallery?`,
      confirmLabel: "Remove Photo",
      tone: "warning",
      onConfirm: () => {
        setGalleryItems((prev) => prev.filter((item) => item.id !== id));
        appendAudit("GALLERY_PHOTO_REMOVED", `Removed "${title}" from gallery`);
      },
    });
  };

  const requestBookingStatus = (
    booking: AdminBooking,
    status: AdminBooking["status"]
  ) => {
    if (status === "No-Show" || status === "Cancelled") {
      setConfirmModal({
        title: `Mark Booking as ${status}`,
        description: `Update ${booking.customer}'s slot (${booking.slot}) to "${status}"? Online payment reference ${booking.paymentRef} will update accordingly.`,
        confirmLabel: `Confirm ${status}`,
        tone: "warning",
        onConfirm: () => {
          setBookings((prev) =>
            prev.map((b) => (b.id === booking.id ? { ...b, status } : b))
          );
          appendAudit(
            "BOOKING_UPDATED",
            `${booking.id.toUpperCase()} (${booking.customer}) -> ${status}`
          );
        },
      });
      return;
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, status } : b))
    );
    appendAudit(
      "BOOKING_UPDATED",
      `${booking.id.toUpperCase()} (${booking.customer}) -> ${status}`
    );
  };

  const handleAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(newExpenseAmount);
    if (!newExpenseNote.trim() || !amt || amt <= 0) {
      setAlertModal({
        title: "Missing Expense Information",
        description:
          "Please enter a valid positive MWK amount and an expense note before recording.",
        tone: "warning",
      });
      return;
    }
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
    setAlertModal({
      title: "Expense Recorded",
      description: `${exp.category} (${formatMwk(exp.amountMwk)}) has been subtracted from this month's net statement.`,
      tone: "success",
    });
  };

  const adjustStock = (id: string, delta: number) => {
    setStock((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(0, item.quantity + delta);
        appendAudit(
          "STOCK_ADJUSTED",
          `${item.name}: ${item.quantity} -> ${nextQty} ${item.unit}`
        );
        return { ...item, quantity: nextQty };
      })
    );
  };

  const handleAddPromo = (e: FormEvent) => {
    e.preventDefault();
    if (!newPromoTitle.trim()) {
      setAlertModal({
        title: "Promotion Title Required",
        description: "Enter a clear campaign title before publishing.",
        tone: "warning",
      });
      return;
    }
    const title = newPromoTitle.trim();
    const discount = newPromoDiscount.trim() || "Special Offer";
    setConfirmModal({
      title: "Publish Promotion",
      description: `Send "${title}" (${discount}) to "${newPromoAudience}" via Customer Portal & Email only? Phone numbers are never used for SMS marketing (BR-08).`,
      confirmLabel: "Publish Offer",
      onConfirm: () => {
        const promo: AdminPromotion = {
          id: `pr-${Date.now()}`,
          title,
          audience: newPromoAudience,
          channel: "Portal & Email",
          discount,
          dates: "Active Now",
          active: true,
        };
        setPromotions((prev) => [promo, ...prev]);
        appendAudit(
          "PROMOTION_PUBLISHED",
          `"${promo.title}" sent via Portal & Email to ${promo.audience}`
        );
        setNewPromoTitle("");
        setAlertModal({
          title: "Promotion Published",
          description: `"${promo.title}" is now visible in targeted Customer Portals and on the Public Website.`,
          tone: "success",
        });
      },
    });
  };

  const requestSaveRules = () => {
    setConfirmModal({
      title: "Save Business Rules Settings",
      description: `Apply ${rules.mwkPerPoint.toLocaleString()} MWK/point and ${rules.commissionPercent}% commission to all future transactions? Past records remain unchanged (CFG-04).`,
      confirmLabel: "Apply New Rules",
      onConfirm: () => {
        appendAudit(
          "RULES_UPDATED",
          `Updated rules: ${rules.mwkPerPoint} MWK/pt, ${rules.commissionPercent}% commission`
        );
        setAlertModal({
          title: "Rules Settings Saved",
          description:
            "Updated loyalty and commission rules are active immediately for future check-ins and bookings.",
          tone: "success",
        });
      },
    });
  };

  const q = searchQuery.trim().toLowerCase();
  const currentLabel =
    NAV_ITEMS.find((i) => i.id === section)?.label ?? "Overview";

  const filteredBookingsList = bookings.filter(
    (b) =>
      (bookingFilter === "All" || b.status === bookingFilter) &&
      (!q ||
        b.customer.toLowerCase().includes(q) ||
        b.paymentRef.toLowerCase().includes(q))
  );
  const safeBookingsPage = Math.min(
    bookingsPage,
    Math.max(1, Math.ceil(filteredBookingsList.length / ADMIN_PAGE_SIZE))
  );
  const pagedBookings = filteredBookingsList.slice(
    (safeBookingsPage - 1) * ADMIN_PAGE_SIZE,
    safeBookingsPage * ADMIN_PAGE_SIZE
  );

  const filteredCustomersList = customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.phone.includes(q)
  );
  const safeCustomersPage = Math.min(
    customersPage,
    Math.max(1, Math.ceil(filteredCustomersList.length / ADMIN_PAGE_SIZE))
  );
  const pagedCustomers = filteredCustomersList.slice(
    (safeCustomersPage - 1) * ADMIN_PAGE_SIZE,
    safeCustomersPage * ADMIN_PAGE_SIZE
  );

  const filteredStaffList = staff.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q)
  );
  const safeStaffPage = Math.min(
    staffPage,
    Math.max(1, Math.ceil(filteredStaffList.length / ADMIN_PAGE_SIZE))
  );
  const pagedStaff = filteredStaffList.slice(
    (safeStaffPage - 1) * ADMIN_PAGE_SIZE,
    safeStaffPage * ADMIN_PAGE_SIZE
  );

  const filteredAuditList = auditLog.filter(
    (a) =>
      !q ||
      a.user.toLowerCase().includes(q) ||
      a.action.toLowerCase().includes(q) ||
      a.record.toLowerCase().includes(q)
  );
  const safeAuditPage = Math.min(
    auditPage,
    Math.max(1, Math.ceil(filteredAuditList.length / ADMIN_PAGE_SIZE))
  );
  const pagedAudit = filteredAuditList.slice(
    (safeAuditPage - 1) * ADMIN_PAGE_SIZE,
    safeAuditPage * ADMIN_PAGE_SIZE
  );

  return (
    <div className="flex min-h-[100svh] w-full bg-[#fafafa] text-[#111111]">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar (Compact height so no scrollbar on desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-[#eaeaea] bg-[#f7f7f7] p-3.5 transition-transform duration-300 lg:sticky lg:top-0 lg:h-[100svh] lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-3">
          {/* Logo Header */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Image
                src={SITE_INFO.logo}
                alt="TIMO FIRST CLASS Logo"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-[#e5e5e5]"
              />
              <div>
                <p className="text-[11px] font-semibold tracking-tight text-[#111111]">
                  TIMO FIRST CLASS
                </p>
                <p className="font-mono text-[9px] font-medium text-[#b45309]">
                  Admin Control
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-[#6e6e6e] hover:text-[#111111] lg:hidden"
              aria-label="Close sidebar"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Nav Links — Readable Size */}
          <nav aria-label="Admin sections" className="space-y-0.5">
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
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-all ${
                    active
                      ? "border border-[#e5e5e5] bg-[#fffbeb] font-semibold text-[#111111] shadow-2xs"
                      : "font-medium text-[#525252] hover:bg-white/70 hover:text-[#111111]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`shrink-0 ${
                        active ? "text-[#d97706]" : "text-[#737373]"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                  {item.id === "finance" && lowStockCount > 0 && (
                    <span className="rounded-full bg-[#e58e1a] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {lowStockCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Compact Bottom Card + User Profile */}
        <div className="space-y-2 pt-2">
          <div className="rounded-xl border border-[#e5e5e5] bg-[#fffbeb]/70 p-2.5 text-center shadow-2xs">
            <div className="flex items-center justify-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e58e1a]" />
              <p className="text-[11px] font-semibold text-[#111111]">
                Checkout Live
              </p>
            </div>
            <p className="mt-0.5 text-[10px] text-[#6e6e6e]">
              1,000 MWK = 1 pt · <span className="font-semibold text-[#b45309]">5%</span>
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1">
              <Link
                href="/portal"
                className="rounded-lg border border-[#e5e5e5] bg-white py-1 text-[10px] font-medium text-[#111111] hover:bg-[#f7f7f7]"
              >
                Customer
              </Link>
              <Link
                href="/barber"
                className="rounded-lg border border-[#e5e5e5] bg-white py-1 text-[10px] font-medium text-[#111111] hover:bg-[#f7f7f7]"
              >
                Barber
              </Link>
            </div>
            <Link
              href="/"
              className="mt-1.5 block w-full rounded-lg bg-[#111111] py-1.5 text-[10px] font-medium text-white transition-colors hover:bg-[#d97706]"
            >
              Public Website
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              setSection("profile");
              setSidebarOpen(false);
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1 text-left transition-colors hover:bg-white"
          >
            <div className="flex items-center gap-2 min-w-0">
              {adminAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={adminAvatarUrl}
                  alt={adminName}
                  className="h-7 w-7 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-semibold text-[#fbbf24]">
                  {adminInitials}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-[#111111]">
                  {adminName}
                </p>
                <p className="truncate text-[9px] font-medium text-[#b45309]">
                  My Profile
                </p>
              </div>
            </div>
          </button>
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
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#e5e5e5] bg-[#f7f7f7] text-[#111111] lg:hidden"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <Image
                src={SITE_INFO.logo}
                alt="TIMO FIRST CLASS Logo"
                width={26}
                height={26}
                className="h-6 w-6 rounded-full object-cover"
              />
            </div>
            <p className="text-xs text-[#8c8c8c]">
              Workspace <span className="mx-1">/</span> TIMO First Class{" "}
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
            {/* Notifications Dropdown Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setNotifMenuOpen((prev) => !prev);
                }}
                aria-label="Open notifications menu"
                aria-expanded={notifMenuOpen}
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#111111] hover:bg-[#f7f7f7]"
              >
                <BellIcon className="h-4 w-4" />
                {(lowStockCount > 0 || inactiveCustomersCount > 0) && (
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#e58e1a]" />
                )}
              </button>

              {notifMenuOpen && (
                <>
                  <div
                    aria-hidden="true"
                    onClick={() => setNotifMenuOpen(false)}
                    className="fixed inset-0 z-40"
                  />
                  <div
                    role="menu"
                    aria-label="Admin notifications"
                    className="fixed top-16 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-3xl border border-[#e5e5e5] bg-white p-4 shadow-2xl sm:absolute sm:top-11 sm:right-0 sm:w-88"
                  >
                    <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-3">
                      <p className="text-sm font-semibold text-[#111111]">
                        Notifications
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setNotifReadIds(["n-stock", "n-inactive", "n-bookings"])
                        }
                        className="cursor-pointer text-[11px] font-medium text-[#d97706] hover:underline"
                      >
                        Read all
                      </button>
                    </div>

                    <div className="max-h-72 divide-y divide-[#f2f2f2] overflow-y-auto py-1">
                      {[
                        {
                          id: "n-stock",
                          kind: "STOCK",
                          title: `${lowStockCount} low-stock item${lowStockCount === 1 ? "" : "s"}`,
                          body: "Blades or supplies reached reorder level.",
                          target: "finance" as SectionId,
                        },
                        {
                          id: "n-inactive",
                          kind: "RETENTION",
                          title: `${inactiveCustomersCount} inactive clients (30d+)`,
                          body: "Target with a win-back promotion in Promotions.",
                          target: "customers" as SectionId,
                        },
                        {
                          id: "n-bookings",
                          kind: "BOOKINGS",
                          title: `${bookings.filter((b) => b.status === "Pending (15m)").length} pending booking hold(s)`,
                          body: "Review live booking holds and confirmed chairs.",
                          target: "bookings" as SectionId,
                        },
                      ].map((item) => {
                        const unread = !notifReadIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setNotifReadIds((prev) =>
                                prev.includes(item.id) ? prev : [...prev, item.id]
                              );
                              setNotifMenuOpen(false);
                              setSection(item.target);
                            }}
                            className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2 py-3 text-left transition-colors hover:bg-[#fafafa]"
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                unread ? "bg-[#e58e1a]" : "bg-[#d4d4d4]"
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <span className="font-mono text-[10px] font-semibold text-[#6e6e6e]">
                                {item.kind}
                              </span>
                              <p className="mt-0.5 truncate text-xs font-semibold text-[#111111]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#6e6e6e]">
                                {item.body}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="border-t border-[#f0f0f0] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifMenuOpen(false);
                          setAlertsDrawerOpen(true);
                        }}
                        className="w-full cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
                      >
                        Open Full Alerts Drawer
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Admin Profile Dropdown Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifMenuOpen(false);
                  setProfileMenuOpen((prev) => !prev);
                }}
                aria-label="Open admin profile menu"
                aria-expanded={profileMenuOpen}
                className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#111111] font-mono text-[10px] font-semibold text-[#fbbf24]"
              >
                {adminAvatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={adminAvatarUrl}
                    alt={adminName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  adminInitials
                )}
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    aria-hidden="true"
                    onClick={() => setProfileMenuOpen(false)}
                    className="fixed inset-0 z-40"
                  />
                  <div
                    role="menu"
                    aria-label="Admin profile menu"
                    className="fixed top-16 right-4 z-50 w-64 rounded-3xl border border-[#e5e5e5] bg-white p-3 shadow-2xl sm:absolute sm:top-11 sm:right-0"
                  >
                    <div className="border-b border-[#f0f0f0] px-2 pb-3">
                      <p className="text-sm font-semibold text-[#111111]">
                        {adminName}
                      </p>
                      <p className="font-mono text-[10px] text-[#d97706] uppercase">
                        Shop Administrator
                      </p>
                    </div>

                    <div className="space-y-1 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setSection("profile");
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#111111] hover:bg-[#fafafa]"
                      >
                        <span>My Profile &amp; Settings</span>
                        <span className="text-[#8c8c8c]">→</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setSection("audit");
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#111111] hover:bg-[#fafafa]"
                      >
                        <span>Security Audit Log</span>
                        <span className="text-[#8c8c8c]">→</span>
                      </button>
                      <Link
                        href="/"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-[#111111] hover:bg-[#fafafa]"
                      >
                        <span>Public Website</span>
                        <span className="text-[#8c8c8c]">↗</span>
                      </Link>
                    </div>

                    <div className="border-t border-[#f0f0f0] pt-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full cursor-pointer rounded-xl bg-[#111111] py-2 text-xs font-semibold text-white transition-colors hover:bg-red-600"
                      >
                        Log Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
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
          {/* Greeting + Date + Primary Gold-Accented Button */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-[#d97706] uppercase">
                Good afternoon, {adminName.split(" ")[0] || "Timo"}
              </p>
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
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5e5e5] bg-[#fffbeb] px-3.5 py-2 text-xs font-medium text-[#b45309]">
                <ClockIcon className="h-3.5 w-3.5 text-[#d97706]" />
                <span>{reportPeriod}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  requestExportReport(
                    section === "reports" ? activeReportTab : "sales",
                    "CSV"
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#d97706] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#b45309]"
              >
                <DownloadIcon className="h-3.5 w-3.5" />
                <span>Export Report</span>
              </button>
            </div>
          </div>

          {/* ================= 1. DASHBOARD OVERVIEW ================= */}
          {section === "dashboard" && (
            <>
              {/* Row 1: 4 Monochrome KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Total Revenue",
                    value: formatMwk(totalMonthSales),
                    trend: "+32%",
                    sub: "vs last month",
                    bars: [12, 16, 10, 18, 14, 22, 18, 24, 20, 26, 22, 28],
                  },
                  {
                    label: "Total Visits",
                    value: totalVisits.toLocaleString(),
                    trend: "+24%",
                    sub: "vs last month",
                    bars: [10, 14, 18, 12, 20, 16, 22, 18, 24, 20, 26, 22],
                  },
                  {
                    label: "Paid Bookings",
                    value: `${bookings.filter((b) => b.status === "Confirmed" || b.status === "Completed").length}`,
                    trend: "+8%",
                    sub: "online checkout",
                    bars: [14, 12, 16, 18, 14, 16, 20, 18, 22, 16, 20, 24],
                  },
                  {
                    label: "Commission Owed",
                    value: formatMwk(totalCommissionOwed),
                    trend: "5% rate",
                    sub: "referral commission",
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
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e5e5e5] bg-[#fffbeb] text-[#d97706]">
                        <CheckCircleIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-2xl font-semibold tracking-tight text-[#111111]">
                          {kpi.value}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#6e6e6e]">
                          <span className="font-semibold text-[#d97706]">
                            {kpi.trend}
                          </span>{" "}
                          {kpi.sub}
                        </p>
                      </div>

                      <div
                        aria-hidden="true"
                        className="flex h-7 items-end gap-[2.5px]"
                      >
                        {kpi.bars.map((h, i) => (
                          <span
                            key={i}
                            style={{ height: `${h}px` }}
                            className={`w-[2px] rounded-full ${
                              i >= 9 ? "bg-[#e58e1a]" : "bg-[#e5e5e5]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Row 1B: Income vs Expenses & Net Profit / Loss Indicator */}
              {(() => {
                const maxBar = Math.max(1, totalMonthSales, totalOutflow);
                const incomeBarPct = Math.round((totalMonthSales / maxBar) * 100);
                const expenseBarPct = Math.round((totalOutflow / maxBar) * 100);
                return (
                  <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f0f0] pb-4">
                      <div>
                        <h2 className="text-sm font-semibold text-[#111111]">
                          Income, Expenses &amp; Profit / Loss Position
                        </h2>
                        <p className="text-xs text-[#6e6e6e]">
                          Live monthly performance comparing service revenue
                          against shop expenses and {rules.commissionPercent}%
                          staff commission.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${
                            isOperatingInProfit
                              ? "bg-[#ecfdf5] text-[#047857]"
                              : "bg-[#fef2f2] text-[#dc2626]"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isOperatingInProfit ? "bg-[#10b981]" : "bg-[#ef4444]"
                            }`}
                          />
                          {isOperatingInProfit
                            ? `PROFIT (+${profitMarginPct}% margin)`
                            : `LOSS (${profitMarginPct}% deficit)`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSection("finance")}
                          className="cursor-pointer rounded-lg border border-[#e5e5e5] px-3 py-1.5 text-[11px] font-medium text-[#111111] hover:border-[#111111]"
                        >
                          Record Expense
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="rounded-xl bg-[#fafafa] p-4">
                        <p className="text-[11px] font-medium text-[#6e6e6e]">
                          Gross Income (Service Sales)
                        </p>
                        <p className="mt-1 font-mono text-xl font-semibold text-[#111111]">
                          {formatMwk(totalMonthSales)}
                        </p>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e5e5e5]">
                          <div
                            style={{ width: `${incomeBarPct}%` }}
                            className="h-full rounded-full bg-[#111111] transition-all duration-500"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#fafafa] p-4">
                        <p className="text-[11px] font-medium text-[#6e6e6e]">
                          Total Expenses + Staff Commission
                        </p>
                        <p className="mt-1 font-mono text-xl font-semibold text-[#111111]">
                          {formatMwk(totalOutflow)}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#6e6e6e]">
                          Shop: {formatMwk(totalExpenses)} · Comm:{" "}
                          {formatMwk(totalCommissionCost)}
                        </p>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e5e5e5]">
                          <div
                            style={{ width: `${expenseBarPct}%` }}
                            className="h-full rounded-full bg-[#e58e1a] transition-all duration-500"
                          />
                        </div>
                      </div>

                      <div
                        className={`rounded-xl p-4 ${
                          isOperatingInProfit ? "bg-[#fffbeb]" : "bg-[#fef2f2]"
                        }`}
                      >
                        <p className="text-[11px] font-medium text-[#525252]">
                          {isOperatingInProfit
                            ? "Net Profit (In Profit)"
                            : "Net Loss (At a Loss)"}
                        </p>
                        <p
                          className={`mt-1 font-mono text-xl font-semibold ${
                            isOperatingInProfit
                              ? "text-[#047857]"
                              : "text-[#dc2626]"
                          }`}
                        >
                          {isOperatingInProfit ? "+" : "-"}
                          {formatMwk(Math.abs(netMonthResult))}
                        </p>
                        <p className="mt-1 text-[11px] text-[#6e6e6e]">
                          {isOperatingInProfit
                            ? `Shop retains ${profitMarginPct}% after expenses & commissions.`
                            : "Expenses exceed current recorded service revenue."}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Row 2: Shop Activity & Visits by Status */}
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
                        <span className="h-2 w-2 rounded-full bg-[#e58e1a]" />
                        Completed (Peak)
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#111111]" />
                        Booked
                      </span>
                    </div>
                  </div>

                  <div className="relative flex h-52 items-end justify-between gap-1.5 pt-8 sm:gap-2.5">
                    <div className="pointer-events-none absolute top-2 left-1/2 z-10 -translate-x-1/2 rounded-xl border border-[#e5e5e5] bg-[#fffbeb] px-3 py-2 text-[11px] shadow-sm">
                      <p className="font-semibold text-[#b45309]">
                        Dec 17, 2026
                      </p>
                      <p className="text-[#525252]">
                        Completed <strong className="text-[#d97706]">28</strong> ·
                        Booked <strong className="text-[#111111]">18</strong>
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
                                ? "bg-[#e58e1a]"
                                : "bg-[#f3e8d2] hover:bg-[#111111]"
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

                {/* Donut Chart */}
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
                          stroke="#f5f5f4"
                          strokeWidth="16"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#e58e1a"
                          strokeWidth="16"
                          strokeDasharray="110 264"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#111111"
                          strokeWidth="16"
                          strokeDasharray="70 264"
                          strokeDashoffset="-110"
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="42"
                          fill="transparent"
                          stroke="#fbbf24"
                          strokeWidth="16"
                          strokeDasharray="45 264"
                          strokeDashoffset="-180"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <p className="font-mono text-xl font-semibold text-[#111111]">
                          48
                        </p>
                        <p className="text-[10px] font-medium text-[#b45309]">Today</p>
                      </div>
                    </div>

                    <div className="w-full space-y-2 text-xs">
                      {[
                        {
                          label: "Confirmed",
                          count: 18,
                          pct: "37%",
                          dot: "bg-[#e58e1a]",
                        },
                        {
                          label: "In Chair",
                          count: 14,
                          pct: "29%",
                          dot: "bg-[#111111]",
                        },
                        {
                          label: "Completed",
                          count: 8,
                          pct: "17%",
                          dot: "bg-[#fbbf24]",
                        },
                        {
                          label: "Pending",
                          count: 8,
                          pct: "17%",
                          dot: "bg-[#e5e5e5]",
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between"
                        >
                          <span className="flex items-center gap-2 text-[#525252]">
                            <span
                              className={`h-2 w-2 rounded-full ${row.dot}`}
                            />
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

              {/* Row 3: Barber Chair Timeline + Right Stack */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-[#111111]">
                        Barber Chair Timeline
                      </h2>
                      <p className="text-xs text-[#6e6e6e]">
                        Track active chairs, walk-ins, and online paid slots.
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
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fffbeb] font-mono text-[10px] font-semibold text-[#b45309]">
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
                                    className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] font-mono text-[8px] text-[#fbbf24] ring-2 ring-white"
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

          {/* ================= 2. BOOKINGS & ONLINE PAYMENTS ================= */}
          {section === "bookings" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Bookings view mode"
                    className="inline-flex rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={bookingsViewMode === "calendar"}
                      onClick={() => setBookingsViewMode("calendar")}
                      className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                        bookingsViewMode === "calendar"
                          ? "bg-[#111111] text-white"
                          : "text-[#525252] hover:text-[#111111]"
                      }`}
                    >
                      Attendance Calendar
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={bookingsViewMode === "list"}
                      onClick={() => setBookingsViewMode("list")}
                      className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                        bookingsViewMode === "list"
                          ? "bg-[#111111] text-white"
                          : "text-[#525252] hover:text-[#111111]"
                      }`}
                    >
                      Bookings List
                    </button>
                  </div>

                  {bookingsViewMode === "list" &&
                    [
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
                  Online checkout verified · Free cancel up to{" "}
                  {rules.freeCancelHours}h before slot
                </p>
              </div>

              {bookingsViewMode === "calendar" ? (() => {
                type AttendedClientRecord = {
                  customer: string;
                  service: string;
                  time: string;
                  barber: string;
                  amountMwk: number;
                  method: "Cash" | "Mobile Money" | "Online";
                };
                const attendedRecords: Record<number, AttendedClientRecord[]> = {
                  18: [
                    { customer: "Chisomo Banda", service: "Cut and Wash", time: "14:30", barber: "Kondwani Phiri", amountMwk: 5000, method: "Online" },
                    { customer: "Thabo Mwale", service: "VIP Cut", time: "16:00", barber: "Timo Banda", amountMwk: 5000, method: "Cash" },
                  ],
                  19: [
                    { customer: "Dalitso Phiri", service: "Basic Cut", time: "10:00", barber: "Yamikani Chirwa", amountMwk: 3000, method: "Cash" },
                    { customer: "Lumbani Gondwe", service: "Facial Treatment", time: "12:00", barber: "Timo Banda", amountMwk: 10000, method: "Mobile Money" },
                    { customer: "Mphatso Kamanga", service: "VIP Cut", time: "15:30", barber: "Kondwani Phiri", amountMwk: 5000, method: "Cash" },
                  ],
                  20: [
                    { customer: "Yamikani Chirwa", service: "Hair Conditioning", time: "09:30", barber: "Timo Banda", amountMwk: 6000, method: "Mobile Money" },
                  ],
                  21: [
                    { customer: "Chisomo Banda", service: "VIP Cut", time: "09:15", barber: "Timo Banda", amountMwk: 5000, method: "Online" },
                    { customer: "Pemphero Nkhoma", service: "Basic Cut", time: "11:00", barber: "Kondwani Phiri", amountMwk: 3000, method: "Cash" },
                    { customer: "Takondwa Zimba", service: "Kids Cut", time: "13:30", barber: "Yamikani Chirwa", amountMwk: 2000, method: "Cash" },
                    { customer: "Kondwani Mwanza", service: "Cut and Wash", time: "16:45", barber: "Timo Banda", amountMwk: 5000, method: "Mobile Money" },
                  ],
                  22: [
                    ...bookings
                      .filter(
                        (b) => b.status === "Completed" || b.status === "Confirmed"
                      )
                      .map((b) => ({
                        customer: b.customer,
                        service: b.service,
                        time: b.slot,
                        barber: b.barber,
                        amountMwk: b.amountMwk,
                        method: "Online" as const,
                      })),
                    { customer: "Tadala Banda", service: "Facial Treatment", time: "15:15", barber: "Yamikani Chirwa", amountMwk: 10000, method: "Mobile Money" },
                  ],
                  23: [
                    { customer: "Wongani Kanyenda", service: "VIP Cut", time: "10:30", barber: "Timo Banda", amountMwk: 5000, method: "Cash" },
                    { customer: "Chimwemwe Chunda", service: "Facial Treatment", time: "14:00", barber: "Yamikani Chirwa", amountMwk: 10000, method: "Mobile Money" },
                  ],
                };

                const selectedDayEntries =
                  attendedRecords[selectedCalendarDay] ?? [];
                const selectedDayRevenue = selectedDayEntries.reduce(
                  (acc, item) => acc + item.amountMwk,
                  0
                );
                const monthAttendedClients = Object.values(
                  attendedRecords
                ).reduce((acc, list) => acc + list.length, 0);
                const monthAttendedRevenue = Object.values(
                  attendedRecords
                ).reduce(
                  (acc, list) =>
                    acc + list.reduce((s, entry) => s + entry.amountMwk, 0),
                  0
                );

                return (
                  <div className="space-y-5">
                    {/* Monthly Attendance & Revenue KPI Strip */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl bg-[#fafafa] p-3.5 text-xs">
                        <p className="text-[#6e6e6e]">Total Clients Attended</p>
                        <p className="mt-1 font-mono text-lg font-semibold text-[#111111]">
                          {monthAttendedClients} clients
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#fafafa] p-3.5 text-xs">
                        <p className="text-[#6e6e6e]">
                          Total Revenue from Attended Visits
                        </p>
                        <p className="mt-1 font-mono text-lg font-semibold text-[#d97706]">
                          {formatMwk(monthAttendedRevenue)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#fafafa] p-3.5 text-xs">
                        <p className="text-[#6e6e6e]">
                          Dec {selectedCalendarDay} Day Revenue
                        </p>
                        <p className="mt-1 font-mono text-lg font-semibold text-[#111111]">
                          {formatMwk(selectedDayRevenue)}
                        </p>
                      </div>
                    </div>

                    {/* Full-Width Calendar Table */}
                    <div className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 sm:p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-[#111111]">
                            December 2026 — Clients Attended &amp; Daily Revenue
                          </h3>
                          <p className="text-[11px] text-[#6e6e6e]">
                            Shows actual clients served (walk-ins &amp; checked-in
                            visits) and revenue generated per day. Click any date
                            to view who came.
                          </p>
                        </div>
                        <span className="rounded-full bg-[#fff7ed] px-3 py-1 font-mono text-[11px] font-semibold text-[#c7740a]">
                          Dec {selectedCalendarDay}: {selectedDayEntries.length}{" "}
                          attended · {formatMwk(selectedDayRevenue)}
                        </span>
                      </div>

                      {/* MOBILE COMPACT CALENDAR (Zero Horizontal Scroll) */}
                      <div className="space-y-4 md:hidden">
                        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[#8c8c8c] uppercase">
                          <span>M</span>
                          <span>T</span>
                          <span>W</span>
                          <span>T</span>
                          <span>F</span>
                          <span>S</span>
                          <span>S</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1.5">
                          {/* Dec 1, 2026 is a Tuesday -> 1 leading spacer */}
                          <div />
                          {Array.from({ length: 31 }, (_, i) => i + 1).map(
                            (day) => {
                              const dayList = attendedRecords[day] ?? [];
                              const count = dayList.length;
                              const dayRev = dayList.reduce(
                                (sum, x) => sum + x.amountMwk,
                                0
                              );
                              const isSelected = selectedCalendarDay === day;
                              const revShort =
                                dayRev >= 1000
                                  ? `${Math.round(dayRev / 1000)}k`
                                  : `${dayRev}`;
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  onClick={() => setSelectedCalendarDay(day)}
                                  className={`flex aspect-square cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border text-center transition-all ${
                                    isSelected
                                      ? "border-[#111111] bg-[#111111] text-white shadow-xs"
                                      : count > 0
                                        ? "border-[#e5e5e5] bg-white text-[#111111]"
                                        : "border-transparent bg-white/60 text-[#9ca3af]"
                                  }`}
                                >
                                  <span className="font-mono text-xs font-semibold leading-none">
                                    {day}
                                  </span>
                                  {count > 0 ? (
                                    <span
                                      className={`font-mono text-[9px] font-semibold leading-none ${
                                        isSelected
                                          ? "text-[#fbbf24]"
                                          : "text-[#d97706]"
                                      }`}
                                    >
                                      {revShort}
                                    </span>
                                  ) : (
                                    <span className="h-[9px]" />
                                  )}
                                </button>
                              );
                            }
                          )}
                        </div>

                        {/* Quick-Jump Active Days List (Clean Mobile Cards) */}
                        <div className="space-y-2 border-t border-[#e5e5e5] pt-3">
                          <p className="text-[11px] font-medium text-[#6e6e6e]">
                            Days with Attended Clients
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(attendedRecords).map(
                              ([dayKey, list]) => {
                                const dayNum = Number(dayKey);
                                const rev = list.reduce(
                                  (sum, x) => sum + x.amountMwk,
                                  0
                                );
                                const isSelected =
                                  selectedCalendarDay === dayNum;
                                return (
                                  <button
                                    key={dayNum}
                                    type="button"
                                    onClick={() =>
                                      setSelectedCalendarDay(dayNum)
                                    }
                                    className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                                      isSelected
                                        ? "border-[#111111] bg-[#111111] text-white"
                                        : "border-[#e5e5e5] bg-white text-[#111111]"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="font-mono text-xs font-semibold">
                                        Dec {dayNum}
                                      </span>
                                      <span
                                        className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                                          isSelected
                                            ? "bg-[#e58e1a] text-white"
                                            : "bg-[#f2f2f2] text-[#111111]"
                                        }`}
                                      >
                                        {list.length}
                                      </span>
                                    </div>
                                    <p
                                      className={`mt-1 font-mono text-[11px] font-semibold ${
                                        isSelected
                                          ? "text-[#fbbf24]"
                                          : "text-[#d97706]"
                                      }`}
                                    >
                                      {formatMwk(rev)}
                                    </p>
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>
                      </div>

                      {/* DESKTOP FULL CALENDAR TABLE */}
                      <div className="hidden overflow-x-auto md:block">
                        <div className="min-w-[600px]">
                          <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-semibold text-[#8c8c8c] uppercase">
                            <span>Mon</span>
                            <span>Tue</span>
                            <span>Wed</span>
                            <span>Thu</span>
                            <span>Fri</span>
                            <span>Sat</span>
                            <span>Sun</span>
                          </div>
                          <div className="mt-2 grid grid-cols-7 gap-2">
                            {/* Dec 1, 2026 is a Tuesday -> 1 leading spacer */}
                            <div />
                            {Array.from({ length: 31 }, (_, i) => i + 1).map(
                              (day) => {
                                const dayList = attendedRecords[day] ?? [];
                                const count = dayList.length;
                                const dayRev = dayList.reduce(
                                  (sum, x) => sum + x.amountMwk,
                                  0
                                );
                                const isSelected = selectedCalendarDay === day;
                                return (
                                  <button
                                    key={day}
                                    type="button"
                                    onClick={() => setSelectedCalendarDay(day)}
                                    className={`flex min-h-[84px] cursor-pointer flex-col justify-between rounded-xl border p-2 text-left transition-all ${
                                      isSelected
                                        ? "border-[#111111] bg-[#111111] text-white shadow-sm"
                                        : count > 0
                                          ? "border-[#e5e5e5] bg-white text-[#111111] hover:border-[#111111]"
                                          : "border-[#ececec]/70 bg-white/60 text-[#8c8c8c] hover:border-[#d4d4d4]"
                                    }`}
                                  >
                                    <div className="flex w-full items-center justify-between gap-1">
                                      <span className="font-mono text-xs font-semibold">
                                        {day}
                                      </span>
                                      {count > 0 && (
                                        <span
                                          className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                                            isSelected
                                              ? "bg-[#e58e1a] text-white"
                                              : "bg-[#f2f2f2] text-[#111111]"
                                          }`}
                                        >
                                          {count} attended
                                        </span>
                                      )}
                                    </div>
                                    {count > 0 ? (
                                      <div className="space-y-0.5">
                                        <p
                                          className={`font-mono text-[10px] font-semibold ${
                                            isSelected
                                              ? "text-[#fbbf24]"
                                              : "text-[#d97706]"
                                          }`}
                                        >
                                          {formatMwk(dayRev)}
                                        </p>
                                        <p
                                          className={`truncate text-[10px] ${
                                            isSelected
                                              ? "text-white/75"
                                              : "text-[#6e6e6e]"
                                          }`}
                                        >
                                          {dayList[0].customer}
                                          {count > 1 ? ` +${count - 1}` : ""}
                                        </p>
                                      </div>
                                    ) : (
                                      <span className="text-[10px] opacity-40">
                                        —
                                      </span>
                                    )}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Selected Day Breakdown: Clients Attended & Revenue */}
                    <div className="space-y-3 rounded-2xl border border-[#ececec] bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f0f0] pb-3">
                        <div>
                          <p className="font-mono text-[10px] font-semibold text-[#d97706] uppercase">
                            December {selectedCalendarDay}, 2026
                          </p>
                          <h4 className="text-sm font-semibold text-[#111111]">
                            Clients Attended ({selectedDayEntries.length})
                          </h4>
                        </div>
                        <div className="rounded-xl bg-[#fafafa] px-3.5 py-2 text-right">
                          <p className="text-[10px] text-[#6e6e6e]">
                            Daily Revenue Earned
                          </p>
                          <p className="font-mono text-sm font-semibold text-[#111111]">
                            {formatMwk(selectedDayRevenue)}
                          </p>
                        </div>
                      </div>

                      {selectedDayEntries.length === 0 ? (
                        <p className="py-6 text-center text-xs text-[#6e6e6e]">
                          No attended clients recorded on December{" "}
                          {selectedCalendarDay}.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                          {selectedDayEntries.map((entry, idx) => (
                            <div
                              key={`${entry.customer}-${idx}`}
                              className="flex items-center justify-between gap-3 rounded-xl border border-[#ececec] bg-[#fafafa] p-3 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                                  {getInitials(entry.customer)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-[#111111]">
                                    {entry.customer}
                                  </p>
                                  <p className="truncate text-[11px] text-[#525252]">
                                    {entry.service} · {entry.barber}
                                  </p>
                                  <p className="font-mono text-[10px] text-[#8c8c8c]">
                                    {entry.time} · {entry.method}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 font-mono text-xs font-semibold text-[#d97706]">
                                {formatMwk(entry.amountMwk)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })() : (
                <>

              {/* Mobile Card List (Bookings) */}
              <div className="space-y-3 md:hidden">
                {pagedBookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                            {getInitials(b.customer)}
                          </span>
                          <div>
                            <p className="font-semibold text-[#111111]">
                              {b.customer}
                            </p>
                            <p className="text-[11px] text-[#6e6e6e]">
                              {b.service} · {b.barber}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                            b.status === "Confirmed" || b.status === "Completed"
                              ? "bg-[#111111] text-white"
                              : "bg-[#efefef] text-[#525252]"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#eaeaea] pt-2.5 text-[11px]">
                        <div>
                          <span className="text-[#8c8c8c]">Slot</span>
                          <p className="font-mono font-medium text-[#111111]">
                            {b.slot}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[#8c8c8c]">Amount</span>
                          <p className="font-mono font-semibold text-[#111111]">
                            {formatMwk(b.amountMwk)}
                          </p>
                        </div>
                        <div className="col-span-2 flex items-center justify-between text-[10px] text-[#6e6e6e]">
                          <span>Ref: {b.paymentRef}</span>
                          <span>Fee: {formatMwk(b.gatewayFeeMwk)}</span>
                        </div>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => requestBookingStatus(b, "Completed")}
                          className="flex-1 cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-2 text-[11px] font-medium text-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => requestBookingStatus(b, "No-Show")}
                          className="flex-1 cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-2 text-[11px] font-medium text-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          No-Show
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                    <tr>
                      <th className="py-3 font-medium">Customer</th>
                      <th className="py-3 font-medium">Barber</th>
                      <th className="py-3 font-medium">Service</th>
                      <th className="py-3 font-medium">Slot</th>
                      <th className="py-3 font-medium">Amount</th>
                      <th className="py-3 font-medium">Payment Ref (Fee)</th>
                      <th className="py-3 font-medium">Status</th>
                      <th className="py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f2]">
                    {pagedBookings.map((b) => (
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
                            {b.paymentRef} ({formatMwk(b.gatewayFeeMwk)})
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
                                  requestBookingStatus(b, "Completed")
                                }
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#111111] hover:text-white"
                              >
                                Complete
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  requestBookingStatus(b, "No-Show")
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

              <PaginationBar
                currentPage={safeBookingsPage}
                totalItems={filteredBookingsList.length}
                pageSize={ADMIN_PAGE_SIZE}
                onPageChange={setBookingsPage}
              />
                </>
              )}
            </div>
          )}

          {/* ================= 3. USER MANAGEMENT: CUSTOMERS, QR CARDS & BARBERS ================= */}
          {section === "customers" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#111111]">
                    User Management — Customers &amp; Barbers (MGT-01 / MGT-04)
                  </h2>
                  <p className="text-xs text-[#6e6e6e]">
                    Add and manage customer accounts, QR cards, points, and
                    barber profiles from one place.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddCustomerDrawerOpen(true)}
                    className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#d97706]"
                  >
                    + Add Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddStaffDrawerOpen(true)}
                    className="cursor-pointer rounded-xl border border-[#e5e5e5] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    + Add Barber
                  </button>
                </div>
              </div>

              {/* Segmented Switcher: Customers vs Barbers */}
              <div
                role="tablist"
                aria-label="User management directory"
                className="inline-flex rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={userMgmtTab === "customers"}
                  onClick={() => setUserMgmtTab("customers")}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    userMgmtTab === "customers"
                      ? "bg-[#111111] text-white"
                      : "text-[#525252] hover:text-[#111111]"
                  }`}
                >
                  Customers &amp; QR ({customers.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={userMgmtTab === "barbers"}
                  onClick={() => setUserMgmtTab("barbers")}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    userMgmtTab === "barbers"
                      ? "bg-[#111111] text-white"
                      : "text-[#525252] hover:text-[#111111]"
                  }`}
                >
                  Barbers &amp; Staff ({staff.length})
                </button>
              </div>

              {userMgmtTab === "customers" ? (
                <>

              {/* Mobile Card List (Customers) */}
              <div className="space-y-3 md:hidden">
                {pagedCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openCustomerInspector(c)}
                          className="flex cursor-pointer items-center gap-2.5 text-left"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-white">
                            {getInitials(c.name)}
                          </span>
                          <div>
                            <p className="font-semibold text-[#111111]">
                              {c.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#6e6e6e]">
                              {c.code} · {c.phone}
                            </p>
                          </div>
                        </button>
                        <span className="shrink-0 rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#fbbf24]">
                          {c.points} pts
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eaeaea] pt-2.5 text-[11px] text-[#525252]">
                        <span>{c.cardType}</span>
                        <span>Last: {c.lastVisit}</span>
                        {c.inactiveDays >= 30 && (
                          <span className="rounded-full bg-[#e58e1a]/15 px-2 py-0.5 text-[10px] font-semibold text-[#c7740a]">
                            30d+ Inactive
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openCustomerInspector(c)}
                          className="flex-1 cursor-pointer rounded-xl bg-[#111111] py-2 text-[11px] font-medium text-white"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => requestReplacementCard(c)}
                          className="flex-1 cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-2 text-[11px] font-medium text-[#111111]"
                        >
                          Replace Card
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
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
                    {pagedCustomers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#fafafa]">
                          <td className="py-3.5 font-mono font-medium text-[#111111]">
                            {c.code}
                          </td>
                          <td className="py-3.5">
                            <button
                              type="button"
                              onClick={() => openCustomerInspector(c)}
                              className="flex cursor-pointer items-center gap-2.5 text-left hover:underline"
                            >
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
                            </button>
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
                                onClick={() => openCustomerInspector(c)}
                                className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#262626]"
                              >
                                Manage
                              </button>
                              <button
                                type="button"
                                onClick={() => requestReplacementCard(c)}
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

              <PaginationBar
                currentPage={safeCustomersPage}
                totalItems={filteredCustomersList.length}
                pageSize={ADMIN_PAGE_SIZE}
                onPageChange={setCustomersPage}
              />
                </>
              ) : (
                <>
                  {/* Mobile Card List (Barbers & Staff inside User Management) */}
                  <div className="space-y-3 md:hidden">
                    {pagedStaff.map((s) => {
                        const comm = Math.round(
                          (s.monthSalesMwk * rules.commissionPercent) / 100
                        );
                        const meta = staffScheduleMap[s.id];
                        return (
                          <div
                            key={s.id}
                            className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-[#fbbf24]">
                                  {getInitials(s.name)}
                                </span>
                                <div>
                                  <p className="font-semibold text-[#111111]">
                                    {s.name}
                                  </p>
                                  <p className="text-[11px] text-[#6e6e6e]">
                                    {s.role} · {meta?.workingDays ?? "Mon – Sat"}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                                  s.active
                                    ? "bg-[#111111] text-white"
                                    : "bg-[#efefef] text-[#6e6e6e]"
                                }`}
                              >
                                {s.active ? "Active" : "Deactivated"}
                              </span>
                            </div>

                            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#eaeaea] pt-2.5 text-[11px]">
                              <div>
                                <span className="text-[#8c8c8c]">Referred</span>
                                <p className="font-mono font-medium text-[#111111]">
                                  {s.referredCustomers}
                                </p>
                              </div>
                              <div>
                                <span className="text-[#8c8c8c]">Sales</span>
                                <p className="font-mono font-medium text-[#111111]">
                                  {formatMwk(s.monthSalesMwk)}
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="text-[#8c8c8c]">
                                  {rules.commissionPercent}% Comm
                                </span>
                                <p className="font-mono font-semibold text-[#d97706]">
                                  {formatMwk(comm)}
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingStaff(s)}
                                className="flex-1 cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-2 text-[11px] font-medium text-[#111111]"
                              >
                                Manage
                              </button>
                              <button
                                type="button"
                                onClick={() => requestToggleStaffActive(s)}
                                className="flex-1 cursor-pointer rounded-xl bg-[#111111] py-2 text-[11px] font-medium text-white"
                              >
                                {s.active ? "Deactivate" : "Activate"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* Desktop Table (Barbers & Staff inside User Management) */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[700px] text-left text-xs">
                      <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                        <tr>
                          <th className="py-3 font-medium">Barber / Staff</th>
                          <th className="py-3 font-medium">Role &amp; Schedule</th>
                          <th className="py-3 font-medium">Referred</th>
                          <th className="py-3 font-medium">Month Sales</th>
                          <th className="py-3 font-medium">Status</th>
                          <th className="py-3 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f2f2f2]">
                        {pagedStaff.map((s) => {
                            const meta = staffScheduleMap[s.id];
                            return (
                              <tr key={s.id} className="hover:bg-[#fafafa]">
                                <td className="py-3.5 font-medium text-[#111111]">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-[#fbbf24]">
                                      {getInitials(s.name)}
                                    </span>
                                    <div>
                                      <p className="font-semibold text-[#111111]">
                                        {s.name}
                                      </p>
                                      {meta?.specialty && (
                                        <p className="text-[11px] text-[#6e6e6e]">
                                          {meta.specialty}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3.5 text-[#525252]">
                                  <p>{s.role}</p>
                                  <p className="font-mono text-[10px] text-[#8c8c8c]">
                                    {meta?.workingDays ?? "Mon – Sat"}
                                  </p>
                                </td>
                                <td className="py-3.5 font-mono text-[#525252]">
                                  {s.referredCustomers}
                                </td>
                                <td className="py-3.5 font-mono text-[#111111]">
                                  {formatMwk(s.monthSalesMwk)}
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
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingStaff(s)}
                                      className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#262626]"
                                    >
                                      Manage
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => requestToggleStaffActive(s)}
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

                  <PaginationBar
                    currentPage={safeStaffPage}
                    totalItems={filteredStaffList.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setStaffPage}
                  />
                </>
              )}
            </div>
          )}

          {/* ================= 4. STAFF & COMMISSION ================= */}
          {section === "staff" && (
            <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Barbers, Staff Accounts &amp; {rules.commissionPercent}%
                    Referral Commission
                  </h2>
                  <p className="text-xs text-[#6e6e6e]">
                    Add barbers or managers, edit schedules &amp; specialties,
                    and preserve history on deactivation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddStaffDrawerOpen(true)}
                  className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#d97706]"
                >
                  + Add Barber / Staff
                </button>
              </div>

              {/* Mobile Card List (Staff & Commission) */}
              <div className="space-y-3 md:hidden">
                {staff.map((s) => {
                  const comm = Math.round(
                    (s.monthSalesMwk * rules.commissionPercent) / 100
                  );
                  const meta = staffScheduleMap[s.id];
                  return (
                    <div
                      key={s.id}
                      className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-[#fbbf24]">
                            {getInitials(s.name)}
                          </span>
                          <div>
                            <p className="font-semibold text-[#111111]">
                              {s.name}
                            </p>
                            <p className="text-[11px] text-[#6e6e6e]">
                              {s.role} · {meta?.workingDays ?? "Mon – Sat"}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                            s.active
                              ? "bg-[#111111] text-white"
                              : "bg-[#efefef] text-[#6e6e6e]"
                          }`}
                        >
                          {s.active ? "Active" : "Deactivated"}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#eaeaea] pt-2.5 text-[11px]">
                        <div>
                          <span className="text-[#8c8c8c]">Referred</span>
                          <p className="font-mono font-medium text-[#111111]">
                            {s.referredCustomers}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#8c8c8c]">Sales</span>
                          <p className="font-mono font-medium text-[#111111]">
                            {formatMwk(s.monthSalesMwk)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[#8c8c8c]">
                            {rules.commissionPercent}% Comm
                          </span>
                          <p className="font-mono font-semibold text-[#d97706]">
                            {formatMwk(comm)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingStaff(s)}
                          className="flex-1 cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-2 text-[11px] font-medium text-[#111111]"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          disabled={s.commissionPaid}
                          onClick={() => requestMarkCommissionPaid(s)}
                          className="flex-1 cursor-pointer rounded-xl bg-[#111111] py-2 text-[11px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {s.commissionPaid ? "Paid" : "Mark Paid"}
                        </button>
                        <button
                          type="button"
                          onClick={() => requestToggleStaffActive(s)}
                          className="w-full cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-1.5 text-[11px] font-medium text-[#525252]"
                        >
                          {s.active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[740px] text-left text-xs">
                  <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                    <tr>
                      <th className="py-3 font-medium">Staff Member</th>
                      <th className="py-3 font-medium">Role &amp; Schedule</th>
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
                      const meta = staffScheduleMap[s.id];
                      return (
                        <tr key={s.id} className="hover:bg-[#fafafa]">
                          <td className="py-3.5 font-medium text-[#111111]">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] text-[#fbbf24]">
                                {getInitials(s.name)}
                              </span>
                              <div>
                                <p className="font-semibold text-[#111111]">
                                  {s.name}
                                </p>
                                {meta?.specialty && (
                                  <p className="text-[11px] text-[#6e6e6e]">
                                    {meta.specialty}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 text-[#525252]">
                            <p>{s.role}</p>
                            <p className="font-mono text-[10px] text-[#8c8c8c]">
                              {meta?.workingDays ?? "Mon – Sat"}
                            </p>
                          </td>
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
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingStaff(s)}
                                className="cursor-pointer rounded-lg border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#f2f2f2]"
                              >
                                Manage
                              </button>
                              <button
                                type="button"
                                disabled={s.commissionPaid}
                                onClick={() => requestMarkCommissionPaid(s)}
                                className="cursor-pointer rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {s.commissionPaid ? "Paid" : "Mark Paid"}
                              </button>
                              <button
                                type="button"
                                onClick={() => requestToggleStaffActive(s)}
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

          {/* ================= 5. STORE CONTENT, CUT CATALOG, RULES & GALLERY (MERGED TABBED CMS) ================= */}
          {section === "content" && (
            <div className="space-y-5">
              {/* Sub-Tab Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5e5e5] bg-white p-4 shadow-2xs">
                <div>
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Store, Catalog, Rules &amp; Gallery (CFG-01 / CFG-05)
                  </h2>
                  <p className="text-xs text-[#6e6e6e]">
                    Manage store messages, cut pricing &amp; catalog photos,
                    loyalty/commission rules, and the studio gallery.
                  </p>
                </div>
                <div
                  role="tablist"
                  aria-label="Store content sections"
                  className="flex flex-wrap gap-1.5 rounded-2xl bg-[#f2f2f2] p-1.5"
                >
                  {[
                    { id: "store" as const, label: "Store & Messages" },
                    { id: "pricing" as const, label: "Cut Catalog & Prices" },
                    { id: "rules" as const, label: "Loyalty & Rules" },
                    { id: "gallery" as const, label: "Gallery Manager" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={contentTab === t.id}
                      onClick={() => setContentTab(t.id)}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                        contentTab === t.id
                          ? "bg-[#111111] text-white shadow-2xs"
                          : "text-[#525252] hover:text-[#111111]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* TAB 1: Store Details & Public Messages */}
              {contentTab === "store" && (
                <form
                  onSubmit={handleSaveStoreContent}
                  className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="cms-name"
                        className="text-xs font-medium text-[#111111]"
                      >
                        Brand Name &amp; Tagline
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="cms-name"
                          type="text"
                          value={storeContent.shopName}
                          onChange={(e) =>
                            setStoreContent((p) => ({
                              ...p,
                              shopName: e.target.value,
                            }))
                          }
                          placeholder="Shop Name"
                          className="h-10 w-1/2 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs font-semibold"
                        />
                        <input
                          id="cms-tagline"
                          type="text"
                          aria-label="Shop Tagline"
                          value={storeContent.tagline}
                          onChange={(e) =>
                            setStoreContent((p) => ({
                              ...p,
                              tagline: e.target.value,
                            }))
                          }
                          placeholder="Tagline"
                          className="h-10 w-1/2 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="cms-phone"
                        className="text-xs font-medium text-[#111111]"
                      >
                        Public Phone / WhatsApp
                      </label>
                      <input
                        id="cms-phone"
                        type="tel"
                        value={storeContent.phone}
                        onChange={(e) =>
                          setStoreContent((p) => ({
                            ...p,
                            phone: e.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="cms-hours"
                        className="text-xs font-medium text-[#111111]"
                      >
                        Opening Hours
                      </label>
                      <input
                        id="cms-hours"
                        type="text"
                        value={storeContent.hoursLabel}
                        onChange={(e) =>
                          setStoreContent((p) => ({
                            ...p,
                            hoursLabel: e.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="cms-address"
                      className="text-xs font-medium text-[#111111]"
                    >
                      Store Address &amp; Map Landmark
                    </label>
                    <input
                      id="cms-address"
                      type="text"
                      value={storeContent.address}
                      onChange={(e) =>
                        setStoreContent((p) => ({
                          ...p,
                          address: e.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="cms-hero"
                        className="text-xs font-medium text-[#111111]"
                      >
                        Home Welcome Message
                      </label>
                      <textarea
                        id="cms-hero"
                        rows={3}
                        value={storeContent.heroMessage}
                        onChange={(e) =>
                          setStoreContent((p) => ({
                            ...p,
                            heroMessage: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-3 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="cms-about"
                        className="text-xs font-medium text-[#111111]"
                      >
                        About Page Message
                      </label>
                      <textarea
                        id="cms-about"
                        rows={3}
                        value={storeContent.aboutMessage}
                        onChange={(e) =>
                          setStoreContent((p) => ({
                            ...p,
                            aboutMessage: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-[#111111] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d97706]"
                    >
                      Publish Store Info &amp; Messages
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: Cut Pricing Catalog, Add Service & Service Images */}
              {contentTab === "pricing" && (
                <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111111]">
                        Services, Packages, Add-Ons &amp; Gift Cards (MWK)
                      </h3>
                      <p className="text-xs text-[#6e6e6e]">
                        Add new cuts, grooming packages, add-ons, or gift cards,
                        edit MWK prices, toggle visibility, or replace catalog photos.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        appendAudit(
                          "PRICE_LIST_PUBLISHED",
                          `Synced ${services.filter((s) => s.active).length} active service prices & catalog photos`
                        );
                        setAlertModal({
                          title: "Catalog & Prices Synced",
                          description:
                            "Updated MWK prices and cut catalog photos are live across the website and counter.",
                          tone: "success",
                        });
                      }}
                      className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d97706]"
                    >
                      Sync Catalog Changes
                    </button>
                  </div>

                  <form
                    onSubmit={handleAddService}
                    className="grid grid-cols-1 gap-2 rounded-2xl border border-[#ececec] bg-[#fafafa] p-3 sm:grid-cols-12"
                  >
                    <select
                      aria-label="Catalog item type"
                      value={newServiceCategory}
                      onChange={(e) =>
                        setNewServiceCategory(
                          e.target.value as
                            | "Cuts & Styling"
                            | "Treatments"
                            | "New Package"
                            | "Add-On"
                            | "Gift Card"
                        )
                      }
                      className="h-9 rounded-xl border border-[#e5e5e5] bg-white px-3 text-xs font-medium text-[#111111] focus:outline-none sm:col-span-3"
                    >
                      <option value="Cuts & Styling">Cuts &amp; Styling</option>
                      <option value="Treatments">Treatments</option>
                      <option value="New Package">New Package</option>
                      <option value="Add-On">Add-On</option>
                      <option value="Gift Card">Gift Card</option>
                    </select>
                    <div className="sm:col-span-4">
                      <input
                        key={`svc-name-${adminShakeFields["svc-name"] ?? 0}`}
                        id="svc-name"
                        type="text"
                        value={newServiceName}
                        aria-invalid={Boolean(adminFieldErrors["svc-name"])}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewServiceName(val);
                          if (adminFieldErrors["svc-name"]) {
                            setAdminFieldErrors((prev) => ({
                              ...prev,
                              "svc-name":
                                val.trim().length >= 2
                                  ? undefined
                                  : "Enter a service, package, or gift card name (min 2 chars).",
                            }));
                          }
                        }}
                        placeholder={
                          newServiceCategory === "Gift Card"
                            ? "e.g. TIMO Gold Gift Card..."
                            : newServiceCategory === "New Package"
                              ? "e.g. Executive Grooming Bundle..."
                              : "Add new cut, package, or add-on name..."
                        }
                        className={`h-9 w-full rounded-xl border bg-white px-3 text-xs focus:outline-none ${
                          adminFieldErrors["svc-name"]
                            ? "input-shake border-red-500 bg-red-50/40"
                            : "border-[#e5e5e5] focus:border-[#111111]"
                        }`}
                      />
                      {adminFieldErrors["svc-name"] && (
                        <p className="mt-1 text-[10px] font-medium text-red-600">
                          {adminFieldErrors["svc-name"]}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        key={`svc-price-${adminShakeFields["svc-price"] ?? 0}`}
                        id="svc-price"
                        type="number"
                        value={newServicePrice}
                        aria-invalid={Boolean(adminFieldErrors["svc-price"])}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewServicePrice(val);
                          if (adminFieldErrors["svc-price"]) {
                            setAdminFieldErrors((prev) => ({
                              ...prev,
                              "svc-price":
                                Number(val) > 0
                                  ? undefined
                                  : "Enter a valid MWK price greater than 0.",
                            }));
                          }
                        }}
                        placeholder="Price (MWK)"
                        className={`h-9 w-full rounded-xl border bg-white px-3 font-mono text-xs focus:outline-none ${
                          adminFieldErrors["svc-price"]
                            ? "input-shake border-red-500 bg-red-50/40"
                            : "border-[#e5e5e5] focus:border-[#111111]"
                        }`}
                      />
                      {adminFieldErrors["svc-price"] && (
                        <p className="mt-1 text-[10px] font-medium text-red-600">
                          {adminFieldErrors["svc-price"]}
                        </p>
                      )}
                    </div>
                    <input
                      type="number"
                      value={newServiceDuration}
                      onChange={(e) => setNewServiceDuration(e.target.value)}
                      placeholder="Mins"
                      disabled={newServiceCategory === "Gift Card"}
                      className="h-9 rounded-xl border border-[#e5e5e5] bg-white px-3 font-mono text-xs disabled:opacity-50 focus:outline-none sm:col-span-1"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d97706] sm:col-span-2"
                    >
                      + Add Item
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      "All",
                      "Cuts & Styling",
                      "Treatments",
                      "New Package",
                      "Add-On",
                      "Gift Card",
                    ].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCatalogFilter(cat)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                          catalogFilter === cat
                            ? "bg-[#111111] text-white"
                            : "border border-[#e5e5e5] bg-white text-[#525252] hover:text-[#111111]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {services
                      .filter(
                        (s) =>
                          catalogFilter === "All" ||
                          s.category === catalogFilter
                      )
                      .map((s) => {
                      const imgSrc =
                        serviceImages[s.id] ?? "/images/timo/vip-twist.webp";
                      return (
                        <div
                          key={s.id}
                          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e5e5e5] bg-[#fafafa]"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f2f2]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={s.name}
                              className="h-full w-full object-cover object-[50%_28%]"
                            />
                            <label className="absolute right-2.5 bottom-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/80 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-xs hover:bg-[#d97706]">
                              <CameraIcon className="h-3.5 w-3.5" />
                              <span>Change Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleServiceImageUpload(s.id, s.name, e)
                                }
                                className="sr-only"
                              />
                            </label>
                          </div>

                          <div className="space-y-3 p-4 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="font-semibold text-[#111111]">
                                  {s.name}
                                </p>
                                <p className="text-[11px] text-[#6e6e6e]">
                                  {s.category} · {s.durationMin} min
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleService(s.id)}
                                className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-medium ${
                                  s.active
                                    ? "bg-[#111111] text-white"
                                    : "bg-[#efefef] text-[#6e6e6e]"
                                }`}
                              >
                                {s.active ? "Live" : "Hidden"}
                              </button>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-[#e5e5e5] pt-2.5">
                              <span className="font-mono text-[11px] text-[#6e6e6e]">
                                Price (MWK)
                              </span>
                              <input
                                type="number"
                                aria-label={`Price for ${s.name}`}
                                value={s.priceMwk}
                                onChange={(e) =>
                                  handleUpdateServicePrice(
                                    s.id,
                                    Number(e.target.value) || 0
                                  )
                                }
                                className="h-8 w-28 rounded-lg border border-[#e5e5e5] bg-white px-2.5 text-right font-mono font-semibold text-[#111111]"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: Business Rules Settings */}
              {contentTab === "rules" && (
                <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111111]">
                        Business &amp; Loyalty Rules Settings (CFG-03)
                      </h3>
                      <p className="text-xs text-[#6e6e6e]">
                        Changes apply to future transactions only; past sales and
                        point entries remain unchanged.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={requestSaveRules}
                      className="cursor-pointer rounded-xl bg-[#111111] px-5 py-2 text-xs font-semibold text-white hover:bg-[#d97706]"
                    >
                      Save Rules Settings
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    {[
                      { key: "mwkPerPoint", label: "MWK per 1 Loyalty Point" },
                      {
                        key: "rewardCostPoints",
                        label: "Points for 50% Reward",
                      },
                      {
                        key: "referralPoints",
                        label: "Friend Registration Bonus (pts)",
                      },
                      { key: "feedbackPoints", label: "Feedback Bonus (pts)" },
                      {
                        key: "commissionPercent",
                        label: "Barber Commission (%)",
                      },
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
                          className="flex items-center justify-between gap-4 rounded-xl border border-[#ececec] bg-[#fafafa] px-4 py-3"
                        >
                          <label
                            htmlFor={`rule-${field.key}`}
                            className="font-medium text-[#525252]"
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
                            className="h-8 w-24 rounded-lg border border-[#e5e5e5] bg-white px-2.5 text-right font-mono font-semibold text-[#111111]"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: Image Gallery Manager */}
              {contentTab === "gallery" && (
                <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111111]">
                      Studio &amp; Cut Image Gallery Manager ({galleryItems.length}{" "}
                      Photos)
                    </h3>
                    <p className="text-xs text-[#6e6e6e]">
                      Upload cut photos or manage items visible in the public
                      Gallery &amp; Barber Portfolios.
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddGalleryItem}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={newGalleryTitle}
                        onChange={(e) => setNewGalleryTitle(e.target.value)}
                        placeholder="Photo title (e.g. Executive Fade)"
                        aria-label="New gallery photo title"
                        className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-white px-3 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <select
                        value={newGalleryCategory}
                        onChange={(e) =>
                          setNewGalleryCategory(
                            e.target.value as GalleryItem["category"]
                          )
                        }
                        aria-label="Gallery category"
                        className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-white px-3 text-xs"
                      >
                        <option value="VIP & Basic Cuts">
                          VIP &amp; Basic Cuts
                        </option>
                        <option value="Treatments">Treatments</option>
                        <option value="The Studio">The Studio</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <select
                        value={newGalleryBarber}
                        onChange={(e) => setNewGalleryBarber(e.target.value)}
                        aria-label="Gallery barber"
                        className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-white px-3 text-xs"
                      >
                        {MASTER_BARBERS.map((b) => (
                          <option key={b.id} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-3 flex gap-2">
                      <label className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#e5e5e5] bg-white px-3 text-xs font-medium text-[#111111] hover:border-[#111111]">
                        <CameraIcon className="h-3.5 w-3.5" />
                        <span>Upload Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleGalleryPhotoUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        className="h-9 w-full cursor-pointer rounded-xl bg-[#111111] text-xs font-semibold text-white hover:bg-[#d97706]"
                      >
                        + Add Photo
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {galleryItems.map((item) => (
                      <div
                        key={item.id}
                        className="group overflow-hidden rounded-2xl border border-[#e5e5e5] bg-[#fafafa]"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f2f2]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover object-[50%_28%]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveGalleryItem(item.id, item.title)
                            }
                            aria-label={`Remove ${item.title}`}
                            className="absolute top-2 right-2 cursor-pointer rounded-full bg-black/75 p-1.5 text-white opacity-90 transition-opacity hover:bg-[#dc2626]"
                          >
                            <CloseIcon className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="p-2.5 text-xs">
                          <p className="truncate font-semibold text-[#111111]">
                            {item.title}
                          </p>
                          <p className="truncate text-[10px] text-[#6e6e6e]">
                            {item.category} · {item.barber}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= 6. PROMOTIONS & PRIVATE FEEDBACK ================= */}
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
                    Admin-Only Feedback (+{rules.feedbackPoints} pts per visit)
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
                          <span className="font-mono text-[11px] font-semibold text-[#e58e1a]">
                            {f.rating}/5 Rating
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
            <div className="space-y-6">
              {/* Live Income vs Expenses & Profit / Loss Summary Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                  <p className="text-xs font-medium text-[#6e6e6e]">
                    Total Monthly Income
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                    {formatMwk(totalMonthSales)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6e6e6e]">
                    Recorded counter &amp; online service sales
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                  <p className="text-xs font-medium text-[#6e6e6e]">
                    Total Expenses + Commissions
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                    {formatMwk(totalOutflow)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6e6e6e]">
                    Shop: {formatMwk(totalExpenses)} · {rules.commissionPercent}%
                    Comm: {formatMwk(totalCommissionCost)}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[#6e6e6e]">
                      {isOperatingInProfit ? "Net Profit" : "Net Loss"}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isOperatingInProfit
                          ? "bg-[#ecfdf5] text-[#047857]"
                          : "bg-[#fef2f2] text-[#dc2626]"
                      }`}
                    >
                      {isOperatingInProfit ? "IN PROFIT" : "AT A LOSS"}
                    </span>
                  </div>
                  <p
                    className={`mt-1 font-mono text-2xl font-semibold ${
                      isOperatingInProfit ? "text-[#047857]" : "text-[#dc2626]"
                    }`}
                  >
                    {isOperatingInProfit ? "+" : "-"}
                    {formatMwk(Math.abs(netMonthResult))}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#6e6e6e]">
                    Margin: {profitMarginPct}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs lg:col-span-6">
                  <h2 className="text-sm font-semibold text-[#111111]">
                    Expenses (Net:{" "}
                    <span className="font-mono">
                      {isOperatingInProfit ? "+" : "-"}
                      {formatMwk(Math.abs(netMonthResult))}
                    </span>
                    )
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
            </div>
          )}

          {/* ================= 8. REPORTS TABBED WORKBENCH (DSH-05) ================= */}
          {section === "reports" && (
            <div className="space-y-5">
              {/* Report Type Switch Tabs + Period Switcher */}
              <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111111]">
                      Reports &amp; Analytics Workbench (DSH-05)
                    </h2>
                    <p className="text-xs text-[#6e6e6e]">
                      Switch report types, filter records, inspect live charts,
                      and export specific filtered data.
                    </p>
                  </div>

                  {/* Period Selector */}
                  <div className="flex rounded-full bg-[#f2f2f2] p-1">
                    {(["Dec 2026", "Last 7 Days", "Q4 2026"] as const).map(
                      (period) => (
                        <button
                          key={period}
                          type="button"
                          onClick={() => setReportPeriod(period)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            reportPeriod === period
                              ? "bg-[#111111] text-white"
                              : "text-[#6e6e6e] hover:text-[#111111]"
                          }`}
                        >
                          {period}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Wrapped Switch Tabs for Each Report Type (No Horizontal Clipping on Mobile) */}
                <div
                  role="tablist"
                  aria-label="Report types"
                  className="flex flex-wrap gap-1.5 border-b border-[#ececec] pb-3"
                >
                  {[
                    {
                      id: "sales" as ReportId,
                      label: "Sales Report",
                      icon: <BarChartIcon className="h-3.5 w-3.5" />,
                    },
                    {
                      id: "financial" as ReportId,
                      label: "Income vs Expenses",
                      icon: <WalletIcon className="h-3.5 w-3.5" />,
                    },
                    {
                      id: "commission" as ReportId,
                      label: "5% Commission",
                      icon: <UsersIcon className="h-3.5 w-3.5" />,
                    },
                    {
                      id: "payments" as ReportId,
                      label: "Online Checkout & Fees",
                      icon: <CalendarIcon className="h-3.5 w-3.5" />,
                    },
                    {
                      id: "loyalty" as ReportId,
                      label: "Loyalty & Inactive",
                      icon: <ScissorsIcon className="h-3.5 w-3.5" />,
                    },
                  ].map((rt) => {
                    const active = activeReportTab === rt.id;
                    return (
                      <button
                        key={rt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setActiveReportTab(rt.id);
                          setReportCategoryFilter("All");
                          setReportSearch("");
                        }}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all ${
                          active
                            ? "border border-[#e5e5e5] bg-[#fffbeb] font-semibold text-[#111111] shadow-2xs"
                            : "bg-[#f7f7f7] text-[#525252] hover:bg-[#efefef] hover:text-[#111111]"
                        }`}
                      >
                        {rt.icon}
                        <span>{rt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Per-Tab Filter Controls & Export Triggers */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label="Filter report category"
                      value={reportCategoryFilter}
                      onChange={(e) => setReportCategoryFilter(e.target.value)}
                      className="h-9 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs text-[#111111]"
                    >
                      <option value="All">All Records</option>
                      {activeReportTab === "sales" && (
                        <>
                          <option value="Cuts">Cuts</option>
                          <option value="Wash & Kids">Wash &amp; Kids</option>
                          <option value="Treatments">Treatments</option>
                          <option value="Active Only">Active Only</option>
                          <option value="Off Only">Off Only</option>
                        </>
                      )}
                      {activeReportTab === "financial" && (
                        <>
                          <option value="Supplies & Blades">
                            Supplies &amp; Blades
                          </option>
                          <option value="Utilities">Utilities</option>
                          <option value="Rent">Rent</option>
                          <option value="Maintenance">Maintenance</option>
                        </>
                      )}
                      {activeReportTab === "commission" && (
                        <>
                          <option value="Active Only">Active Staff</option>
                          <option value="Unpaid Only">Unpaid Commission</option>
                          <option value="Paid Only">Paid Commission</option>
                        </>
                      )}
                      {activeReportTab === "payments" && (
                        <>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Pending (15m)">Pending (15m)</option>
                          <option value="Cancelled">Cancelled</option>
                        </>
                      )}
                      {activeReportTab === "loyalty" && (
                        <>
                          <option value="30d+ Inactive">30d+ Inactive</option>
                          <option value="Reward Ready (50+)">
                            Reward Ready (50+ pts)
                          </option>
                          <option value="Digital QR">Digital QR</option>
                          <option value="Physical Card">Physical Card</option>
                        </>
                      )}
                    </select>

                    <input
                      type="search"
                      value={reportSearch}
                      onChange={(e) => setReportSearch(e.target.value)}
                      placeholder="Filter rows..."
                      aria-label="Filter active report rows"
                      className="h-9 w-48 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs text-[#111111] placeholder:text-[#8c8c8c] focus:border-[#111111] focus:bg-white focus:outline-none sm:w-56"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewReport(activeReportTab)}
                      className="cursor-pointer rounded-xl border border-[#e5e5e5] bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                    >
                      Preview Drawer
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        requestExportReport(activeReportTab, "CSV")
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#111111] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#262626]"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                      <span>Download Filtered CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        requestExportReport(activeReportTab, "PDF")
                      }
                      className="cursor-pointer rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3.5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
                    >
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>

              {/* ================= REPORT TAB 1: SALES REPORT ================= */}
              {activeReportTab === "sales" && (() => {
                const totalFilteredRev = filteredReportServices.reduce(
                  (acc, s) =>
                    acc + s.priceMwk * Math.max(1, Math.round(s.soldCount * periodScale)),
                  0
                );
                const totalFilteredCount = filteredReportServices.reduce(
                  (acc, s) => acc + Math.max(1, Math.round(s.soldCount * periodScale)),
                  0
                );
                const maxRev = Math.max(
                  1,
                  ...filteredReportServices.map(
                    (s) => s.priceMwk * Math.max(1, Math.round(s.soldCount * periodScale))
                  )
                );

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Filtered Service Revenue
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {formatMwk(totalFilteredRev)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Filtered Visits Recorded
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {totalFilteredCount.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Avg Ticket Size
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#e58e1a]">
                          {formatMwk(
                            totalFilteredCount > 0
                              ? Math.round(totalFilteredRev / totalFilteredCount)
                              : 0
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Dual Graph: Grouped Vertical Columns (Revenue vs Visits) + Revenue Share Donut */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      {/* Grouped Vertical Column Chart */}
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-7">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#111111]">
                              Revenue &amp; Visits by Service ({reportPeriod})
                            </h3>
                            <p className="text-xs text-[#6e6e6e]">
                              Side-by-side column comparison of MWK revenue and
                              chair visits.
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-[#525252]">
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#111111]" />
                              Revenue (MWK)
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#e58e1a]" />
                              Visits
                            </span>
                          </div>
                        </div>

                        {(() => {
                          const maxCnt = Math.max(
                            1,
                            ...filteredReportServices.map((s) =>
                              Math.max(1, Math.round(s.soldCount * periodScale))
                            )
                          );
                          return (
                            <div className="overflow-x-auto pb-1">
                              <div className="relative flex h-56 min-w-[440px] items-end justify-between gap-3 border-b border-[#ececec] px-2 pt-6 pb-2">
                                {/* Horizontal reference gridlines */}
                                <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
                                  <div className="border-t border-dashed border-[#f0f0f0]" />
                                  <div className="border-t border-dashed border-[#f0f0f0]" />
                                  <div className="border-t border-dashed border-[#f0f0f0]" />
                                </div>

                                {filteredReportServices.map((s) => {
                                  const cnt = Math.max(
                                    1,
                                    Math.round(s.soldCount * periodScale)
                                  );
                                  const rev = s.priceMwk * cnt;
                                  const revPct = Math.max(
                                    8,
                                    Math.round((rev / maxRev) * 100)
                                  );
                                  const cntPct = Math.max(
                                    8,
                                    Math.round((cnt / maxCnt) * 100)
                                  );
                                  return (
                                    <div
                                      key={s.id}
                                      className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2"
                                    >
                                      {/* Value callout */}
                                      <div className="pointer-events-none opacity-0 transition-opacity group-hover:opacity-100 absolute -top-2 rounded-lg border border-[#e5e5e5] bg-white px-2 py-1 text-center shadow-sm">
                                        <p className="font-mono text-[10px] font-semibold text-[#111111] whitespace-nowrap">
                                          {formatMwk(rev)}
                                        </p>
                                        <p className="font-mono text-[9px] text-[#e58e1a] whitespace-nowrap">
                                          {cnt} visits
                                        </p>
                                      </div>

                                      <div className="flex h-36 w-full items-end justify-center gap-1.5">
                                        <div
                                          style={{ height: `${revPct}%` }}
                                          title={`${s.name} Revenue: ${formatMwk(rev)}`}
                                          className="w-4 rounded-t-md bg-[#111111] transition-all duration-500 group-hover:bg-[#333333]"
                                        />
                                        <div
                                          style={{ height: `${cntPct}%` }}
                                          title={`${s.name} Visits: ${cnt}`}
                                          className="w-4 rounded-t-md bg-[#e58e1a] transition-all duration-500 group-hover:opacity-85"
                                        />
                                      </div>

                                      <span className="max-w-[68px] truncate text-center text-[10px] font-medium text-[#525252]">
                                        {s.name}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Revenue Share Donut Breakdown */}
                      <div className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-5">
                        <div>
                          <h3 className="text-sm font-semibold text-[#111111]">
                            Revenue Share Mix
                          </h3>
                          <p className="text-xs text-[#6e6e6e]">
                            Proportional contribution across filtered services.
                          </p>
                        </div>

                        {(() => {
                          const palette = [
                            "#e58e1a",
                            "#111111",
                            "#fbbf24",
                            "#b45309",
                            "#525252",
                            "#fde68a",
                          ];
                          const circ = 2 * Math.PI * 42;
                          const slices = filteredReportServices.reduce<
                            {
                              id: string;
                              name: string;
                              pct: number;
                              dash: number;
                              offset: number;
                              color: string;
                            }[]
                          >((acc, s, idx) => {
                            const cnt = Math.max(
                              1,
                              Math.round(s.soldCount * periodScale)
                            );
                            const rev = s.priceMwk * cnt;
                            const share =
                              totalFilteredRev > 0 ? rev / totalFilteredRev : 0;
                            const dash = share * circ;
                            const prevUsed = acc.reduce(
                              (sum, item) => sum + item.dash,
                              0
                            );
                            acc.push({
                              id: s.id,
                              name: s.name,
                              pct: Math.round(share * 100),
                              dash,
                              offset: -prevUsed,
                              color: palette[idx % palette.length],
                            });
                            return acc;
                          }, []);

                          return (
                            <div className="my-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                                <svg
                                  viewBox="0 0 120 120"
                                  className="h-full w-full -rotate-90"
                                  aria-label="Service revenue share donut"
                                >
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#f2f2f2"
                                    strokeWidth="16"
                                  />
                                  {slices.map((sl) => (
                                    <circle
                                      key={sl.id}
                                      cx="60"
                                      cy="60"
                                      r="42"
                                      fill="transparent"
                                      stroke={sl.color}
                                      strokeWidth="16"
                                      strokeDasharray={`${sl.dash} ${circ}`}
                                      strokeDashoffset={sl.offset}
                                    />
                                  ))}
                                </svg>
                                <div className="absolute text-center">
                                  <p className="font-mono text-xs font-semibold text-[#111111]">
                                    {filteredReportServices.length}
                                  </p>
                                  <p className="text-[10px] text-[#6e6e6e]">
                                    Services
                                  </p>
                                </div>
                              </div>

                              <div className="w-full space-y-1.5 text-xs">
                                {slices.map((sl) => (
                                  <div
                                    key={sl.id}
                                    className="flex items-center justify-between gap-2"
                                  >
                                    <span className="flex items-center gap-2 truncate text-[#525252]">
                                      <span
                                        style={{ backgroundColor: sl.color }}
                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                      />
                                      <span className="truncate">{sl.name}</span>
                                    </span>
                                    <span className="font-mono font-semibold text-[#111111]">
                                      {sl.pct}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Detailed Sales Table / Mobile Cards */}
                    <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                      <div className="space-y-2.5 md:hidden">
                        {filteredReportServices.map((s) => {
                          const cnt = Math.max(
                            1,
                            Math.round(s.soldCount * periodScale)
                          );
                          return (
                            <div
                              key={s.id}
                              className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#111111]">
                                  {s.name}
                                </span>
                                <span className="font-mono font-semibold text-[#111111]">
                                  {formatMwk(s.priceMwk * cnt)}
                                </span>
                              </div>
                              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6e6e6e]">
                                <span>
                                  {s.category} · {cnt} visits
                                </span>
                                <span className="font-mono">
                                  {formatMwk(s.priceMwk)} each
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[600px] text-left text-xs">
                          <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                            <tr>
                              <th className="py-3 font-medium">Service</th>
                              <th className="py-3 font-medium">Category</th>
                              <th className="py-3 font-medium">Unit Price</th>
                              <th className="py-3 font-medium">Visits</th>
                              <th className="py-3 font-medium">Status</th>
                              <th className="py-3 text-right font-medium">
                                Total Revenue
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f2f2f2]">
                            {filteredReportServices.map((s) => {
                              const cnt = Math.max(
                                1,
                                Math.round(s.soldCount * periodScale)
                              );
                              return (
                                <tr key={s.id} className="hover:bg-[#fafafa]">
                                  <td className="py-3 font-semibold text-[#111111]">
                                    {s.name}
                                  </td>
                                  <td className="py-3 text-[#525252]">
                                    {s.category}
                                  </td>
                                  <td className="py-3 font-mono text-[#525252]">
                                    {formatMwk(s.priceMwk)}
                                  </td>
                                  <td className="py-3 font-mono text-[#111111]">
                                    {cnt}
                                  </td>
                                  <td className="py-3">
                                    <span className="rounded-full bg-[#f2f2f2] px-2 py-0.5 font-mono text-[10px] text-[#111111]">
                                      {s.active ? "Active" : "Off"}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right font-mono font-semibold text-[#111111]">
                                    {formatMwk(s.priceMwk * cnt)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* ================= REPORT TAB 2: INCOME VS EXPENSES ================= */}
              {activeReportTab === "financial" && (() => {
                const scaledSales = Math.round(totalMonthSales * periodScale);
                const scaledExpenses = filteredReportExpenses.reduce(
                  (acc, ex) => acc + Math.round(ex.amountMwk * periodScale),
                  0
                );
                const scaledNet = scaledSales - scaledExpenses;
                const expenseRatio =
                  scaledSales > 0
                    ? Math.min(100, Math.round((scaledExpenses / scaledSales) * 100))
                    : 0;

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">Gross Income</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {formatMwk(scaledSales)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Filtered Expenses ({filteredReportExpenses.length})
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {formatMwk(scaledExpenses)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">Net Margin</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#e58e1a]">
                          {formatMwk(scaledNet)}
                        </p>
                      </div>
                    </div>

                    {/* Dual Graph: Waterfall / Column Margin + Expense Category Donut */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-7">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#111111]">
                              Income vs Expenses &amp; Net Margin ({reportPeriod})
                            </h3>
                            <p className="text-xs text-[#6e6e6e]">
                              Vertical P&amp;L comparison across gross intake,
                              expenses, and net margin.
                            </p>
                          </div>
                          <span className="rounded-full bg-[#f5f5f5] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#111111]">
                            Expense ratio: {expenseRatio}%
                          </span>
                        </div>

                        {(() => {
                          const maxFin = Math.max(
                            1,
                            scaledSales,
                            scaledExpenses,
                            Math.abs(scaledNet)
                          );
                          const finCols = [
                            {
                              label: "Gross Revenue",
                              val: scaledSales,
                              pct: Math.max(10, Math.round((scaledSales / maxFin) * 100)),
                              color: "bg-[#111111]",
                            },
                            {
                              label: "Expenses",
                              val: scaledExpenses,
                              pct: Math.max(10, Math.round((scaledExpenses / maxFin) * 100)),
                              color: "bg-[#737373]",
                            },
                            {
                              label: "Net Margin",
                              val: scaledNet,
                              pct: Math.max(10, Math.round((Math.abs(scaledNet) / maxFin) * 100)),
                              color: "bg-[#e58e1a]",
                            },
                          ];
                          return (
                            <div className="relative flex h-52 items-end justify-around gap-6 border-b border-[#ececec] px-4 pt-6 pb-2">
                              <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
                                <div className="border-t border-dashed border-[#f0f0f0]" />
                                <div className="border-t border-dashed border-[#f0f0f0]" />
                                <div className="border-t border-dashed border-[#f0f0f0]" />
                              </div>
                              {finCols.map((col) => (
                                <div
                                  key={col.label}
                                  className="relative z-10 flex h-full flex-1 max-w-[110px] flex-col items-center justify-end gap-2"
                                >
                                  <span className="font-mono text-[11px] font-semibold text-[#111111] whitespace-nowrap">
                                    {formatMwk(col.val)}
                                  </span>
                                  <div className="flex h-32 w-12 items-end justify-center overflow-hidden rounded-t-xl bg-[#f5f5f5]">
                                    <div
                                      style={{ height: `${col.pct}%` }}
                                      className={`w-full rounded-t-xl transition-all duration-500 ${col.color}`}
                                    />
                                  </div>
                                  <span className="text-center text-[11px] font-medium text-[#525252]">
                                    {col.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Expense Share Donut */}
                      <div className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-5">
                        <div>
                          <h3 className="text-sm font-semibold text-[#111111]">
                            Expense Share by Category
                          </h3>
                          <p className="text-xs text-[#6e6e6e]">
                            Proportional cost breakdown for {reportPeriod}.
                          </p>
                        </div>

                        {(() => {
                          const palette = ["#111111", "#e58e1a", "#737373", "#a3a3a3"];
                          const circ = 2 * Math.PI * 42;
                          const slices = filteredReportExpenses.reduce<
                            {
                              id: string;
                              label: string;
                              pct: number;
                              dash: number;
                              offset: number;
                              color: string;
                            }[]
                          >((acc, ex, idx) => {
                            const amt = Math.round(ex.amountMwk * periodScale);
                            const share = scaledExpenses > 0 ? amt / scaledExpenses : 0;
                            const dash = share * circ;
                            const prevUsed = acc.reduce((s, x) => s + x.dash, 0);
                            acc.push({
                              id: ex.id,
                              label: ex.category,
                              pct: Math.round(share * 100),
                              dash,
                              offset: -prevUsed,
                              color: palette[idx % palette.length],
                            });
                            return acc;
                          }, []);

                          return (
                            <div className="my-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                                <svg
                                  viewBox="0 0 120 120"
                                  className="h-full w-full -rotate-90"
                                  aria-label="Expense mix donut"
                                >
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#f2f2f2"
                                    strokeWidth="16"
                                  />
                                  {slices.map((sl) => (
                                    <circle
                                      key={sl.id}
                                      cx="60"
                                      cy="60"
                                      r="42"
                                      fill="transparent"
                                      stroke={sl.color}
                                      strokeWidth="16"
                                      strokeDasharray={`${sl.dash} ${circ}`}
                                      strokeDashoffset={sl.offset}
                                    />
                                  ))}
                                </svg>
                                <div className="absolute text-center">
                                  <p className="font-mono text-xs font-semibold text-[#111111]">
                                    {expenseRatio}%
                                  </p>
                                  <p className="text-[10px] text-[#6e6e6e]">
                                    Cost Ratio
                                  </p>
                                </div>
                              </div>

                              <div className="w-full space-y-2 text-xs">
                                {slices.map((sl) => (
                                  <div
                                    key={sl.id}
                                    className="flex items-center justify-between gap-2"
                                  >
                                    <span className="flex items-center gap-2 truncate text-[#525252]">
                                      <span
                                        style={{ backgroundColor: sl.color }}
                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                      />
                                      <span className="truncate">{sl.label}</span>
                                    </span>
                                    <span className="font-mono font-semibold text-[#111111]">
                                      {sl.pct}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Expenses Table / Mobile Cards */}
                    <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                      <div className="space-y-2.5 md:hidden">
                        {filteredReportExpenses.map((ex) => (
                          <div
                            key={ex.id}
                            className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#111111]">
                                {ex.category}
                              </span>
                              <span className="font-mono font-semibold text-[#111111]">
                                {formatMwk(Math.round(ex.amountMwk * periodScale))}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#525252]">
                              {ex.note}
                            </p>
                            <p className="mt-1 font-mono text-[10px] text-[#8c8c8c]">
                              {ex.date}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[560px] text-left text-xs">
                          <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                            <tr>
                              <th className="py-3 font-medium">Category</th>
                              <th className="py-3 font-medium">Description</th>
                              <th className="py-3 font-medium">Date</th>
                              <th className="py-3 text-right font-medium">
                                Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f2f2f2]">
                            {filteredReportExpenses.map((ex) => (
                              <tr key={ex.id} className="hover:bg-[#fafafa]">
                                <td className="py-3 font-semibold text-[#111111]">
                                  {ex.category}
                                </td>
                                <td className="py-3 text-[#525252]">
                                  {ex.note}
                                </td>
                                <td className="py-3 font-mono text-[#6e6e6e]">
                                  {ex.date}
                                </td>
                                <td className="py-3 text-right font-mono font-semibold text-[#111111]">
                                  {formatMwk(
                                    Math.round(ex.amountMwk * periodScale)
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* ================= REPORT TAB 3: 5% BARBER COMMISSION ================= */}
              {activeReportTab === "commission" && (() => {
                const maxComm = Math.max(
                  1,
                  ...filteredReportStaff.map((s) =>
                    Math.round(
                      (s.monthSalesMwk *
                        periodScale *
                        rules.commissionPercent) /
                        100
                    )
                  )
                );
                const totalFilteredComm = filteredReportStaff.reduce(
                  (acc, s) =>
                    acc +
                    Math.round(
                      (s.monthSalesMwk *
                        periodScale *
                        rules.commissionPercent) /
                        100
                    ),
                  0
                );
                const totalUnpaidComm = filteredReportStaff
                  .filter((s) => !s.commissionPaid)
                  .reduce(
                    (acc, s) =>
                      acc +
                      Math.round(
                        (s.monthSalesMwk *
                          periodScale *
                          rules.commissionPercent) /
                          100
                      ),
                    0
                  );

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Total Filtered Commission ({rules.commissionPercent}%)
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {formatMwk(totalFilteredComm)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">Unpaid Owed</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#e58e1a]">
                          {formatMwk(totalUnpaidComm)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Staff Accounts Shown
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {filteredReportStaff.length}
                        </p>
                      </div>
                    </div>

                    {/* Dual Graph: Staff Commission Columns vs Paid/Owed Donut */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-7">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#111111]">
                              5% Referral Commission by Staff ({reportPeriod})
                            </h3>
                            <p className="text-xs text-[#6e6e6e]">
                              Vertical columns compare commission earned and
                              settlement status.
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-[#525252]">
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#111111]" />
                              Paid
                            </span>
                            <span className="flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#e58e1a]" />
                              Owed
                            </span>
                          </div>
                        </div>

                        <div className="overflow-x-auto pb-1">
                          <div className="relative flex h-56 min-w-[420px] items-end justify-between gap-3 border-b border-[#ececec] px-2 pt-6 pb-2">
                            <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
                              <div className="border-t border-dashed border-[#f0f0f0]" />
                              <div className="border-t border-dashed border-[#f0f0f0]" />
                              <div className="border-t border-dashed border-[#f0f0f0]" />
                            </div>
                            {filteredReportStaff.map((s) => {
                              const sales = Math.round(
                                s.monthSalesMwk * periodScale
                              );
                              const comm = Math.round(
                                (sales * rules.commissionPercent) / 100
                              );
                              const pct = Math.max(
                                8,
                                Math.round((comm / maxComm) * 100)
                              );
                              return (
                                <div
                                  key={s.id}
                                  className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2"
                                >
                                  <span className="font-mono text-[10px] font-semibold text-[#111111] whitespace-nowrap">
                                    {formatMwk(comm)}
                                  </span>
                                  <div className="flex h-36 w-full items-end justify-center">
                                    <div
                                      style={{ height: `${pct}%` }}
                                      className={`w-8 rounded-t-lg transition-all duration-500 ${
                                        s.commissionPaid
                                          ? "bg-[#111111]"
                                          : "bg-[#e58e1a]"
                                      }`}
                                    />
                                  </div>
                                  <span className="max-w-[74px] truncate text-center text-[10px] font-medium text-[#525252]">
                                    {s.name.split(" ")[0]}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Paid vs Unpaid Commission Donut */}
                      <div className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-5">
                        <div>
                          <h3 className="text-sm font-semibold text-[#111111]">
                            Settlement Split
                          </h3>
                          <p className="text-xs text-[#6e6e6e]">
                            Paid settlements vs remaining unpaid commission.
                          </p>
                        </div>

                        {(() => {
                          const paidAmt = Math.max(
                            0,
                            totalFilteredComm - totalUnpaidComm
                          );
                          const circ = 2 * Math.PI * 42;
                          const paidShare =
                            totalFilteredComm > 0
                              ? paidAmt / totalFilteredComm
                              : 0;
                          const unpaidShare =
                            totalFilteredComm > 0
                              ? totalUnpaidComm / totalFilteredComm
                              : 0;
                          return (
                            <div className="my-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                                <svg
                                  viewBox="0 0 120 120"
                                  className="h-full w-full -rotate-90"
                                  aria-label="Commission settlement donut"
                                >
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#f2f2f2"
                                    strokeWidth="16"
                                  />
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#111111"
                                    strokeWidth="16"
                                    strokeDasharray={`${paidShare * circ} ${circ}`}
                                  />
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#e58e1a"
                                    strokeWidth="16"
                                    strokeDasharray={`${unpaidShare * circ} ${circ}`}
                                    strokeDashoffset={-(paidShare * circ)}
                                  />
                                </svg>
                                <div className="absolute text-center">
                                  <p className="font-mono text-xs font-semibold text-[#111111]">
                                    {Math.round(paidShare * 100)}%
                                  </p>
                                  <p className="text-[10px] text-[#6e6e6e]">
                                    Paid
                                  </p>
                                </div>
                              </div>
                              <div className="w-full space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="flex items-center gap-2 text-[#525252]">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#111111]" />
                                    Paid Out
                                  </span>
                                  <span className="font-mono font-semibold text-[#111111]">
                                    {formatMwk(paidAmt)}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="flex items-center gap-2 text-[#525252]">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#e58e1a]" />
                                    Owed Now
                                  </span>
                                  <span className="font-mono font-semibold text-[#111111]">
                                    {formatMwk(totalUnpaidComm)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                      <div className="space-y-2.5 md:hidden">
                        {filteredReportStaff.map((s) => {
                          const sales = Math.round(
                            s.monthSalesMwk * periodScale
                          );
                          const comm = Math.round(
                            (sales * rules.commissionPercent) / 100
                          );
                          return (
                            <div
                              key={s.id}
                              className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#111111]">
                                  {s.name}
                                </span>
                                <span className="font-mono font-semibold text-[#d97706]">
                                  {formatMwk(comm)}
                                </span>
                              </div>
                              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6e6e6e]">
                                <span>
                                  {s.role} · {s.referredCustomers} ref
                                </span>
                                <span className="font-mono">
                                  Sales: {formatMwk(sales)} ·{" "}
                                  {s.commissionPaid ? "Paid" : "Unpaid"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[600px] text-left text-xs">
                          <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                            <tr>
                              <th className="py-3 font-medium">Staff Member</th>
                              <th className="py-3 font-medium">Role</th>
                              <th className="py-3 font-medium">Referred</th>
                              <th className="py-3 font-medium">Period Sales</th>
                              <th className="py-3 font-medium">Status</th>
                              <th className="py-3 text-right font-medium">
                                {rules.commissionPercent}% Commission
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f2f2f2]">
                            {filteredReportStaff.map((s) => {
                              const sales = Math.round(
                                s.monthSalesMwk * periodScale
                              );
                              const comm = Math.round(
                                (sales * rules.commissionPercent) / 100
                              );
                              return (
                                <tr key={s.id} className="hover:bg-[#fafafa]">
                                  <td className="py-3 font-semibold text-[#111111]">
                                    {s.name}
                                  </td>
                                  <td className="py-3 text-[#525252]">
                                    {s.role}
                                  </td>
                                  <td className="py-3 font-mono text-[#525252]">
                                    {s.referredCustomers}
                                  </td>
                                  <td className="py-3 font-mono text-[#111111]">
                                    {formatMwk(sales)}
                                  </td>
                                  <td className="py-3">
                                    <span className="rounded-full bg-[#f2f2f2] px-2 py-0.5 font-mono text-[10px] text-[#111111]">
                                      {s.commissionPaid ? "Paid" : "Unpaid"}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right font-mono font-semibold text-[#111111]">
                                    {formatMwk(comm)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* ================= REPORT TAB 4: ONLINE CHECKOUT & FEES ================= */}
              {activeReportTab === "payments" && (() => {
                const filteredPayTotal = filteredReportBookings.reduce(
                  (acc, b) => acc + b.amountMwk,
                  0
                );
                const filteredFeeTotal = filteredReportBookings.reduce(
                  (acc, b) => acc + b.gatewayFeeMwk,
                  0
                );

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Filtered Checkout Volume
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {formatMwk(filteredPayTotal)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Absorbed Gateway Fees
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#e58e1a]">
                          {formatMwk(filteredFeeTotal)}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">Transactions</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {filteredReportBookings.length}
                        </p>
                      </div>
                    </div>

                    {/* Dual Graph: Payment Amount vs Gateway Fee Columns + Status Donut */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-7">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#111111]">
                              Checkout Value vs Status ({reportPeriod})
                            </h3>
                            <p className="text-xs text-[#6e6e6e]">
                              MWK volume and transaction distribution per
                              booking status.
                            </p>
                          </div>
                        </div>

                        {(() => {
                          const statuses = [
                            { key: "Confirmed", color: "bg-[#111111]" },
                            { key: "Completed", color: "bg-[#525252]" },
                            { key: "Pending (15m)", color: "bg-[#e58e1a]" },
                            { key: "Cancelled", color: "bg-[#b3b3b3]" },
                          ] as const;
                          const maxAmt = Math.max(
                            1,
                            ...statuses.map((st) =>
                              bookings
                                .filter((b) => b.status === st.key)
                                .reduce((sum, b) => sum + b.amountMwk, 0)
                            )
                          );
                          return (
                            <div className="relative flex h-52 items-end justify-around gap-4 border-b border-[#ececec] px-2 pt-6 pb-2">
                              <div className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between">
                                <div className="border-t border-dashed border-[#f0f0f0]" />
                                <div className="border-t border-dashed border-[#f0f0f0]" />
                                <div className="border-t border-dashed border-[#f0f0f0]" />
                              </div>
                              {statuses.map((st) => {
                                const rows = bookings.filter(
                                  (b) => b.status === st.key
                                );
                                const amt = rows.reduce(
                                  (sum, b) => sum + b.amountMwk,
                                  0
                                );
                                const pct = Math.max(
                                  10,
                                  Math.round((amt / maxAmt) * 100)
                                );
                                return (
                                  <div
                                    key={st.key}
                                    className="relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2"
                                  >
                                    <span className="font-mono text-[10px] font-semibold text-[#111111] whitespace-nowrap">
                                      {formatMwk(amt)}
                                    </span>
                                    <div className="flex h-32 w-10 items-end justify-center overflow-hidden rounded-t-lg bg-[#f5f5f5]">
                                      <div
                                        style={{ height: `${pct}%` }}
                                        className={`w-full rounded-t-lg transition-all duration-500 ${st.color}`}
                                      />
                                    </div>
                                    <span className="text-center text-[10px] font-medium text-[#525252]">
                                      {st.key} ({rows.length})
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Checkout Status Share Donut */}
                      <div className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-5">
                        <div>
                          <h3 className="text-sm font-semibold text-[#111111]">
                            Checkout Status Share
                          </h3>
                          <p className="text-xs text-[#6e6e6e]">
                            Confirmed vs pending &amp; refunded ratio.
                          </p>
                        </div>

                        {(() => {
                          const items = [
                            { key: "Confirmed", color: "#111111" },
                            { key: "Completed", color: "#525252" },
                            { key: "Pending (15m)", color: "#e58e1a" },
                            { key: "Cancelled", color: "#b3b3b3" },
                          ];
                          const circ = 2 * Math.PI * 42;
                          const slices = items.reduce<
                            {
                              key: string;
                              count: number;
                              pct: number;
                              dash: number;
                              offset: number;
                              color: string;
                            }[]
                          >((acc, it) => {
                            const count = bookings.filter(
                              (b) => b.status === it.key
                            ).length;
                            const share = count / Math.max(1, bookings.length);
                            const dash = share * circ;
                            const prevUsed = acc.reduce((s, x) => s + x.dash, 0);
                            acc.push({
                              key: it.key,
                              count,
                              pct: Math.round(share * 100),
                              dash,
                              offset: -prevUsed,
                              color: it.color,
                            });
                            return acc;
                          }, []);

                          return (
                            <div className="my-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                                <svg
                                  viewBox="0 0 120 120"
                                  className="h-full w-full -rotate-90"
                                  aria-label="Booking status donut"
                                >
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#f2f2f2"
                                    strokeWidth="16"
                                  />
                                  {slices.map((sl) => (
                                    <circle
                                      key={sl.key}
                                      cx="60"
                                      cy="60"
                                      r="42"
                                      fill="transparent"
                                      stroke={sl.color}
                                      strokeWidth="16"
                                      strokeDasharray={`${sl.dash} ${circ}`}
                                      strokeDashoffset={sl.offset}
                                    />
                                  ))}
                                </svg>
                                <div className="absolute text-center">
                                  <p className="font-mono text-xs font-semibold text-[#111111]">
                                    {bookings.length}
                                  </p>
                                  <p className="text-[10px] text-[#6e6e6e]">
                                    Refs
                                  </p>
                                </div>
                              </div>
                              <div className="w-full space-y-2 text-xs">
                                {slices.map((sl) => (
                                  <div
                                    key={sl.key}
                                    className="flex items-center justify-between"
                                  >
                                    <span className="flex items-center gap-2 text-[#525252]">
                                      <span
                                        style={{ backgroundColor: sl.color }}
                                        className="h-2.5 w-2.5 rounded-full"
                                      />
                                      {sl.key}
                                    </span>
                                    <span className="font-mono font-semibold text-[#111111]">
                                      {sl.count} ({sl.pct}%)
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                      <div className="space-y-2.5 md:hidden">
                        {filteredReportBookings.map((b) => (
                          <div
                            key={b.id}
                            className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-[#111111]">
                                {b.paymentRef}
                              </span>
                              <span className="font-mono font-semibold text-[#111111]">
                                {formatMwk(b.amountMwk)}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#525252]">
                              {b.customer} · {b.service} ({b.barber})
                            </p>
                            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#6e6e6e]">
                              <span>{b.status}</span>
                              <span className="font-mono">
                                Fee: {formatMwk(b.gatewayFeeMwk)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[620px] text-left text-xs">
                          <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                            <tr>
                              <th className="py-3 font-medium">Reference</th>
                              <th className="py-3 font-medium">Customer</th>
                              <th className="py-3 font-medium">Barber</th>
                              <th className="py-3 font-medium">Service</th>
                              <th className="py-3 font-medium">Status</th>
                              <th className="py-3 font-medium">Fee</th>
                              <th className="py-3 text-right font-medium">
                                Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f2f2f2]">
                            {filteredReportBookings.map((b) => (
                              <tr key={b.id} className="hover:bg-[#fafafa]">
                                <td className="py-3 font-mono font-semibold text-[#111111]">
                                  {b.paymentRef}
                                </td>
                                <td className="py-3 text-[#111111]">
                                  {b.customer}
                                </td>
                                <td className="py-3 text-[#525252]">
                                  {b.barber}
                                </td>
                                <td className="py-3 text-[#525252]">
                                  {b.service}
                                </td>
                                <td className="py-3">
                                  <span className="rounded-full bg-[#f2f2f2] px-2 py-0.5 font-mono text-[10px]">
                                    {b.status}
                                  </span>
                                </td>
                                <td className="py-3 font-mono text-[#6e6e6e]">
                                  {formatMwk(b.gatewayFeeMwk)}
                                </td>
                                <td className="py-3 text-right font-mono font-semibold text-[#111111]">
                                  {formatMwk(b.amountMwk)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* ================= REPORT TAB 5: LOYALTY & INACTIVE CLIENTS ================= */}
              {activeReportTab === "loyalty" && (() => {
                const totalFilteredPts = filteredReportCustomers.reduce(
                  (acc, c) => acc + c.points,
                  0
                );
                const rewardReadyCount = filteredReportCustomers.filter(
                  (c) => c.points >= 50
                ).length;

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          Total Points Liability
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {totalFilteredPts.toLocaleString()} pts
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          50% Reward Eligible (50+ pts)
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#e58e1a]">
                          {rewardReadyCount} clients
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                        <p className="text-xs text-[#6e6e6e]">
                          30d+ Inactive Shown
                        </p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-[#111111]">
                          {
                            filteredReportCustomers.filter(
                              (c) => c.inactiveDays >= 30
                            ).length
                          }
                        </p>
                      </div>
                    </div>

                    {/* Dual Graph: Per-Customer Points Column Chart + Retention Donut */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-7">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#111111]">
                              Customer Points Balances vs 50-Pt Reward Threshold
                            </h3>
                            <p className="text-xs text-[#6e6e6e]">
                              Amber columns show clients eligible for instant
                              50% reward redemption.
                            </p>
                          </div>
                        </div>

                        {(() => {
                          const maxPts = Math.max(
                            60,
                            ...filteredReportCustomers.map((c) => c.points)
                          );
                          return (
                            <div className="overflow-x-auto pb-1">
                              <div className="relative flex h-52 min-w-[420px] items-end justify-between gap-3 border-b border-[#ececec] px-2 pt-6 pb-2">
                                {/* 50-pt threshold dashed guide */}
                                <div
                                  style={{
                                    bottom: `${Math.round((50 / maxPts) * 128) + 28}px`,
                                  }}
                                  className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#e58e1a]"
                                >
                                  <span className="absolute -top-4 right-2 rounded bg-[#fff7ed] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#c7740a]">
                                    50 pts reward
                                  </span>
                                </div>

                                {filteredReportCustomers.map((c) => {
                                  const pct = Math.max(
                                    10,
                                    Math.round((c.points / maxPts) * 100)
                                  );
                                  const ready = c.points >= 50;
                                  return (
                                    <div
                                      key={c.id}
                                      className="relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2"
                                    >
                                      <span className="font-mono text-[10px] font-semibold text-[#111111]">
                                        {c.points}
                                      </span>
                                      <div className="flex h-32 w-full items-end justify-center">
                                        <div
                                          style={{ height: `${pct}%` }}
                                          className={`w-8 rounded-t-lg transition-all duration-500 ${
                                            ready
                                              ? "bg-[#e58e1a]"
                                              : "bg-[#111111]"
                                          }`}
                                        />
                                      </div>
                                      <span className="max-w-[68px] truncate text-center text-[10px] font-medium text-[#525252]">
                                        {c.name.split(" ")[0]}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Retention & Activity Donut */}
                      <div className="flex flex-col justify-between rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-5">
                        <div>
                          <h3 className="text-sm font-semibold text-[#111111]">
                            Active vs 30d+ Inactive Split
                          </h3>
                          <p className="text-xs text-[#6e6e6e]">
                            Win-back segment vs active visiting members.
                          </p>
                        </div>

                        {(() => {
                          const activeCnt = customers.filter(
                            (c) => c.inactiveDays < 30
                          ).length;
                          const inactiveCnt = customers.filter(
                            (c) => c.inactiveDays >= 30
                          ).length;
                          const circ = 2 * Math.PI * 42;
                          const activeShare =
                            activeCnt / Math.max(1, customers.length);
                          const inactiveShare =
                            inactiveCnt / Math.max(1, customers.length);

                          return (
                            <div className="my-3 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                                <svg
                                  viewBox="0 0 120 120"
                                  className="h-full w-full -rotate-90"
                                  aria-label="Customer retention donut"
                                >
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#f2f2f2"
                                    strokeWidth="16"
                                  />
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#111111"
                                    strokeWidth="16"
                                    strokeDasharray={`${activeShare * circ} ${circ}`}
                                  />
                                  <circle
                                    cx="60"
                                    cy="60"
                                    r="42"
                                    fill="transparent"
                                    stroke="#e58e1a"
                                    strokeWidth="16"
                                    strokeDasharray={`${inactiveShare * circ} ${circ}`}
                                    strokeDashoffset={-(activeShare * circ)}
                                  />
                                </svg>
                                <div className="absolute text-center">
                                  <p className="font-mono text-xs font-semibold text-[#111111]">
                                    {Math.round(activeShare * 100)}%
                                  </p>
                                  <p className="text-[10px] text-[#6e6e6e]">
                                    Active
                                  </p>
                                </div>
                              </div>

                              <div className="w-full space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="flex items-center gap-2 text-[#525252]">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#111111]" />
                                    Active (&lt;30d)
                                  </span>
                                  <span className="font-mono font-semibold text-[#111111]">
                                    {activeCnt} ({Math.round(activeShare * 100)}%)
                                  </span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="flex items-center gap-2 text-[#525252]">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#e58e1a]" />
                                    30+ Days Inactive
                                  </span>
                                  <span className="font-mono font-semibold text-[#111111]">
                                    {inactiveCnt} ({Math.round(inactiveShare * 100)}%)
                                  </span>
                                </div>
                                <div className="flex items-center justify-between border-t border-[#f2f2f2] pt-2">
                                  <span className="text-[#525252]">
                                    50-Pt Reward Ready
                                  </span>
                                  <span className="font-mono font-semibold text-[#e58e1a]">
                                    {rewardReadyCount} clients
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
                      <div className="space-y-2.5 md:hidden">
                        {filteredReportCustomers.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#111111]">
                                {c.name}{" "}
                                <span className="font-mono text-[10px] text-[#6e6e6e]">
                                  ({c.code})
                                </span>
                              </span>
                              <span className="font-mono font-semibold text-[#111111]">
                                {c.points} pts
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6e6e6e]">
                              <span>
                                {c.cardType} · {c.visits} visits
                              </span>
                              <span
                                className={
                                  c.inactiveDays >= 30
                                    ? "font-mono font-semibold text-[#e58e1a]"
                                    : "font-mono"
                                }
                              >
                                {c.inactiveDays}d inactive
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[600px] text-left text-xs">
                          <thead className="border-b border-[#ececec] text-[#6e6e6e]">
                            <tr>
                              <th className="py-3 font-medium">Code</th>
                              <th className="py-3 font-medium">Customer</th>
                              <th className="py-3 font-medium">Card Type</th>
                              <th className="py-3 font-medium">Visits</th>
                              <th className="py-3 font-medium">Inactive Days</th>
                              <th className="py-3 text-right font-medium">
                                Balance
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#f2f2f2]">
                            {filteredReportCustomers.map((c) => (
                              <tr key={c.id} className="hover:bg-[#fafafa]">
                                <td className="py-3 font-mono font-semibold text-[#111111]">
                                  {c.code}
                                </td>
                                <td className="py-3 font-medium text-[#111111]">
                                  {c.name}
                                </td>
                                <td className="py-3 text-[#525252]">
                                  {c.cardType}
                                </td>
                                <td className="py-3 font-mono text-[#525252]">
                                  {c.visits}
                                </td>
                                <td className="py-3 font-mono">
                                  <span
                                    className={
                                      c.inactiveDays >= 30
                                        ? "font-semibold text-[#e58e1a]"
                                        : "text-[#6e6e6e]"
                                    }
                                  >
                                    {c.inactiveDays}d
                                  </span>
                                </td>
                                <td className="py-3 text-right font-mono font-semibold text-[#111111]">
                                  {c.points} pts
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ================= 9. IMMUTABLE AUDIT LOG ================= */}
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

              {/* Mobile Card List (Audit Log) */}
              <div className="space-y-2.5 md:hidden">
                {pagedAudit.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-[#ececec] bg-[#fafafa] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#111111] px-2 py-0.5 font-mono text-[10px] text-white">
                          {entry.action}
                        </span>
                        <span className="font-mono text-[10px] text-[#6e6e6e]">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="mt-2 font-medium text-[#111111]">
                        {entry.user}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#525252]">
                        {entry.record}
                      </p>
                    </div>
                  ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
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
                    {pagedAudit.map((entry) => (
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

              <PaginationBar
                currentPage={safeAuditPage}
                totalItems={filteredAuditList.length}
                pageSize={ADMIN_PAGE_SIZE}
                onPageChange={setAuditPage}
              />
            </div>
          )}

          {/* ================= 10. ADMIN PROFILE ================= */}
          {section === "profile" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Photo + Identity + Studio Details */}
              <form
                onSubmit={handleSaveAdminProfile}
                className="space-y-5 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs lg:col-span-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0f0f0] pb-5">
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#111111] text-[#fbbf24]">
                      {adminAvatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={adminAvatarUrl}
                          alt={adminName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-base font-bold">
                          {adminInitials}
                        </span>
                      )}
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[#111111]">
                        {adminName}
                      </h2>
                      <p className="text-xs font-medium text-[#b45309]">
                        {adminRoleTitle}
                      </p>
                      <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-1.5 text-[11px] font-medium text-[#111111] hover:bg-[#f2f2f2]">
                        <CameraIcon className="h-3.5 w-3.5" />
                        <span>Upload Admin Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAdminAvatarUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <span className="rounded-full bg-[#fffbeb] px-3 py-1 font-mono text-[11px] font-semibold text-[#b45309]">
                    Full System Access
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-name"
                      className="text-xs font-medium text-[#111111]"
                    >
                      Full Name <span className="text-[#d97706]">*</span>
                    </label>
                    <input
                      key={`adm-name-${adminShakeFields["adm-name"] ?? 0}`}
                      id="adm-name"
                      type="text"
                      value={adminName}
                      aria-invalid={Boolean(adminFieldErrors["adm-name"])}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAdminName(val);
                        if (adminFieldErrors["adm-name"]) {
                          setAdminFieldErrors((prev) => ({
                            ...prev,
                            "adm-name":
                              val.trim().length >= 2
                                ? undefined
                                : "Admin full name must be at least 2 characters.",
                          }));
                        }
                      }}
                      className={`h-10 w-full rounded-xl border bg-[#fafafa] px-3 text-xs text-[#111111] focus:outline-none ${
                        adminFieldErrors["adm-name"]
                          ? "input-shake border-red-500 bg-red-50/40"
                          : "border-[#e5e5e5] focus:border-[#111111]"
                      }`}
                    />
                    {adminFieldErrors["adm-name"] && (
                      <p className="text-[11px] font-medium text-red-600">
                        {adminFieldErrors["adm-name"]}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-role"
                      className="text-xs font-medium text-[#111111]"
                    >
                      Title / Position
                    </label>
                    <input
                      id="adm-role"
                      type="text"
                      value={adminRoleTitle}
                      onChange={(e) => setAdminRoleTitle(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs text-[#111111]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-phone"
                      className="text-xs font-medium text-[#111111]"
                    >
                      Admin Phone <span className="text-[#d97706]">*</span>
                    </label>
                    <input
                      key={`adm-phone-${adminShakeFields["adm-phone"] ?? 0}`}
                      id="adm-phone"
                      type="tel"
                      value={adminPhone}
                      aria-invalid={Boolean(adminFieldErrors["adm-phone"])}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAdminPhone(val);
                        if (adminFieldErrors["adm-phone"]) {
                          setAdminFieldErrors((prev) => ({
                            ...prev,
                            "adm-phone":
                              /^(?:\+?265|0)[\s-]?(?:88|99|98|31|21)\d{7}$|^[+\d\s().-]{9,}$/.test(
                                val.trim()
                              )
                                ? undefined
                                : "Enter a valid phone number (e.g. +265 997 029 155).",
                          }));
                        }
                      }}
                      className={`h-10 w-full rounded-xl border bg-[#fafafa] px-3 font-mono text-xs text-[#111111] focus:outline-none ${
                        adminFieldErrors["adm-phone"]
                          ? "input-shake border-red-500 bg-red-50/40"
                          : "border-[#e5e5e5] focus:border-[#111111]"
                      }`}
                    />
                    {adminFieldErrors["adm-phone"] && (
                      <p className="text-[11px] font-medium text-red-600">
                        {adminFieldErrors["adm-phone"]}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="adm-email"
                      className="text-xs font-medium text-[#111111]"
                    >
                      Admin Email (Optional)
                    </label>
                    <input
                      key={`adm-email-${adminShakeFields["adm-email"] ?? 0}`}
                      id="adm-email"
                      type="email"
                      value={adminEmail}
                      aria-invalid={Boolean(adminFieldErrors["adm-email"])}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAdminEmail(val);
                        if (adminFieldErrors["adm-email"]) {
                          setAdminFieldErrors((prev) => ({
                            ...prev,
                            "adm-email":
                              val.trim().length === 0 ||
                              /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
                                ? undefined
                                : "Enter a valid email address or leave blank.",
                          }));
                        }
                      }}
                      className={`h-10 w-full rounded-xl border bg-[#fafafa] px-3 text-xs text-[#111111] focus:outline-none ${
                        adminFieldErrors["adm-email"]
                          ? "input-shake border-red-500 bg-red-50/40"
                          : "border-[#e5e5e5] focus:border-[#111111]"
                      }`}
                    />
                    {adminFieldErrors["adm-email"] && (
                      <p className="text-[11px] font-medium text-red-600">
                        {adminFieldErrors["adm-email"]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4 space-y-2 text-xs">
                  <p className="font-semibold text-[#111111]">
                    Assigned Shop Location ({SITE_INFO.name})
                  </p>
                  <p className="text-[#525252]">
                    {SITE_INFO.address}, {SITE_INFO.city} · Mon–Sun 7AM–8PM
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d97706]"
                  >
                    Save Admin Profile
                  </button>
                </div>
              </form>

              {/* Right Column: Password Rotation + 2FA + Session Timeout (SEC-02) */}
              <div className="space-y-5 lg:col-span-5">
                <form
                  onSubmit={handleUpdateAdminPassword}
                  className="space-y-3.5 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs"
                >
                  <div>
                    <h2 className="text-sm font-semibold text-[#111111]">
                      Admin Security &amp; Password (SEC-02)
                    </h2>
                    <p className="text-xs text-[#6e6e6e]">
                      Passwords are stored hashed and audited upon rotation.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <input
                      type="password"
                      value={adminCurrPass}
                      onChange={(e) => setAdminCurrPass(e.target.value)}
                      placeholder="Current password"
                      aria-label="Current admin password"
                      className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                    />
                    <input
                      type="password"
                      value={adminNewPass}
                      onChange={(e) => setAdminNewPass(e.target.value)}
                      placeholder="New password (min 8 chars)"
                      aria-label="New admin password"
                      className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                    />
                    <input
                      type="password"
                      value={adminConfirmPass}
                      onChange={(e) => setAdminConfirmPass(e.target.value)}
                      placeholder="Confirm new password"
                      aria-label="Confirm admin password"
                      className="h-10 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d97706]"
                  >
                    Update Admin Password
                  </button>
                </form>

                <div className="space-y-4 rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-2xs">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#111111]">
                        Two-Factor Authentication (2FA)
                      </p>
                      <p className="text-[11px] text-[#6e6e6e]">
                        Require verification code on new browser logins
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={adminTwoFactor}
                      onClick={() => setAdminTwoFactor((p) => !p)}
                      className={`h-6 w-11 cursor-pointer rounded-full p-0.5 transition-colors ${
                        adminTwoFactor ? "bg-[#d97706]" : "bg-[#d4d4d4]"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                          adminTwoFactor ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-[#f2f2f2] pt-3.5 text-xs">
                    <div>
                      <p className="font-semibold text-[#111111]">
                        Idle Auto-Signout (SEC-02)
                      </p>
                      <p className="text-[11px] text-[#6e6e6e]">
                        Signs out inactive staff sessions automatically
                      </p>
                    </div>
                    <select
                      aria-label="Idle session timeout"
                      value={adminIdleTimeout}
                      onChange={(e) =>
                        setAdminIdleTimeout(
                          Number(e.target.value) as 15 | 30 | 60
                        )
                      }
                      className="h-9 rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-2.5 font-mono text-xs font-semibold text-[#111111]"
                    >
                      <option value={15}>15 min</option>
                      <option value={30}>30 min</option>
                      <option value={60}>60 min</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= SLIDE-OVER DRAWER: CUSTOMER DETAIL ================= */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-bold text-white">
                    {getInitials(selectedCustomer.name)}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#111111]">
                      {selectedCustomer.name}
                    </h3>
                    <p className="font-mono text-xs text-[#6e6e6e]">
                      {selectedCustomer.code} · {selectedCustomer.cardType}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  aria-label="Close customer drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252] hover:text-[#111111]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-[#fafafa] p-3.5">
                  <p className="text-[#6e6e6e]">Loyalty Balance</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#111111]">
                    {selectedCustomer.points} pts
                  </p>
                </div>
                <div className="rounded-2xl bg-[#fafafa] p-3.5">
                  <p className="text-[#6e6e6e]">Total Visits</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#111111]">
                    {selectedCustomer.visits}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSaveCustomerProfile}
                className="space-y-3 rounded-2xl border border-[#ececec] p-4 text-xs"
              >
                <p className="font-semibold text-[#111111]">
                  Edit Customer &amp; Referring Barber (REF-07)
                </p>
                <div className="space-y-1">
                  <label
                    htmlFor="edit-cust-name"
                    className="text-[11px] text-[#6e6e6e]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="edit-cust-name"
                    type="text"
                    required
                    value={editCustName}
                    onChange={(e) => setEditCustName(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="edit-cust-phone"
                    className="text-[11px] text-[#6e6e6e]"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="edit-cust-phone"
                    type="tel"
                    required
                    value={editCustPhone}
                    onChange={(e) => setEditCustPhone(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="edit-cust-ref"
                    className="text-[11px] text-[#6e6e6e]"
                  >
                    Referring Barber (5% Commission)
                  </label>
                  <select
                    id="edit-cust-ref"
                    value={editCustRefBarber}
                    onChange={(e) => setEditCustRefBarber(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                  >
                    <option value="">Direct Join (No Referral)</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-[#111111] py-2 text-xs font-medium text-white hover:bg-[#d97706]"
                >
                  Save Customer Changes
                </button>
              </form>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#111111]">
                  Adjust Points Ledger (LOY-09)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => adjustCustomerPoints(selectedCustomer.id, 5)}
                    className="cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-medium text-white hover:bg-[#262626]"
                  >
                    +5 pts
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adjustCustomerPoints(selectedCustomer.id, -5)
                    }
                    className="cursor-pointer rounded-xl border border-[#e5e5e5] py-2.5 text-xs font-medium hover:bg-[#fafafa]"
                  >
                    -5 pts
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adjustCustomerPoints(selectedCustomer.id, -50)
                    }
                    className="cursor-pointer rounded-xl border border-[#e5e5e5] py-2.5 text-xs font-medium hover:bg-[#fafafa]"
                  >
                    Redeem 50
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#ececec] pt-4">
              <button
                type="button"
                onClick={() => requestReplacementCard(selectedCustomer)}
                className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                Issue Replacement Physical Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER DRAWER: REPORT PREVIEW ================= */}
      {previewReport && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-lg flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Report Preview · {reportPeriod}
                  </h3>
                  <p className="text-xs text-[#6e6e6e]">
                    Verified ledger data ready for CSV/PDF export
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewReport(null)}
                  aria-label="Close report drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252] hover:text-[#111111]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="divide-y divide-[#f2f2f2] text-xs">
                {previewReport === "sales" &&
                  filteredReportServices.map((s) => {
                    const cnt = Math.max(
                      1,
                      Math.round(s.soldCount * periodScale)
                    );
                    return (
                      <div
                        key={s.id}
                        className="flex items-center justify-between py-3"
                      >
                        <span>
                          {s.name} ({cnt} cuts)
                        </span>
                        <span className="font-mono font-semibold text-[#111111]">
                          {formatMwk(s.priceMwk * cnt)}
                        </span>
                      </div>
                    );
                  })}
                {previewReport === "financial" && (
                  <>
                    <div className="flex items-center justify-between py-3">
                      <span className="font-semibold text-[#111111]">
                        Gross Sales Revenue
                      </span>
                      <span className="font-mono font-semibold text-[#111111]">
                        {formatMwk(Math.round(totalMonthSales * periodScale))}
                      </span>
                    </div>
                    {filteredReportExpenses.map((ex) => (
                      <div
                        key={ex.id}
                        className="flex items-center justify-between py-3 text-[#6e6e6e]"
                      >
                        <span>
                          {ex.category} ({ex.date})
                        </span>
                        <span className="font-mono">
                          -{formatMwk(Math.round(ex.amountMwk * periodScale))}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between py-3 font-semibold text-[#111111]">
                      <span>Net Period Result</span>
                      <span className="font-mono">
                        {formatMwk(
                          Math.round(totalMonthSales * periodScale) -
                            filteredReportExpenses.reduce(
                              (acc, ex) =>
                                acc + Math.round(ex.amountMwk * periodScale),
                              0
                            )
                        )}
                      </span>
                    </div>
                  </>
                )}
                {previewReport === "commission" &&
                  filteredReportStaff.map((s) => {
                    const sales = Math.round(s.monthSalesMwk * periodScale);
                    return (
                      <div
                        key={s.id}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <p className="font-medium text-[#111111]">{s.name}</p>
                          <p className="text-[11px] text-[#6e6e6e]">
                            Sales: {formatMwk(sales)} ·{" "}
                            {s.commissionPaid ? "Paid" : "Owed"}
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-[#111111]">
                          {formatMwk(
                            Math.round((sales * rules.commissionPercent) / 100)
                          )}
                        </span>
                      </div>
                    );
                  })}
                {previewReport === "payments" &&
                  filteredReportBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <p className="font-medium text-[#111111]">
                          {b.paymentRef} · {b.customer}
                        </p>
                        <p className="text-[11px] text-[#6e6e6e]">
                          Fee: {formatMwk(b.gatewayFeeMwk)} · {b.status}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#111111]">
                        {formatMwk(b.amountMwk)}
                      </span>
                    </div>
                  ))}
                {previewReport === "loyalty" &&
                  filteredReportCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <p className="font-medium text-[#111111]">
                          {c.name} ({c.code})
                        </p>
                        <p className="text-[11px] text-[#6e6e6e]">
                          Inactive {c.inactiveDays}d · Last: {c.lastVisit}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#111111]">
                        {c.points} pts
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="flex gap-2.5 border-t border-[#ececec] pt-4">
              <button
                type="button"
                onClick={() => requestExportReport(previewReport, "CSV")}
                className="flex-1 cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => requestExportReport(previewReport, "PDF")}
                className="flex-1 cursor-pointer rounded-xl border border-[#e5e5e5] bg-white py-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER DRAWER: ALERTS & WARNINGS ================= */}
      {alertsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  System Alerts &amp; Shop Notices
                </h3>
                <button
                  type="button"
                  onClick={() => setAlertsDrawerOpen(false)}
                  aria-label="Close alerts drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                {stock
                  .filter((i) => i.quantity <= i.reorderLevel)
                  .map((i) => (
                    <div
                      key={i.id}
                      className="rounded-2xl border border-[#e5e5e5] bg-[#fffbeb] p-4"
                    >
                      <p className="font-semibold text-[#111111]">
                        Low Stock: {i.name}
                      </p>
                      <p className="mt-1 text-[#6e6e6e]">
                        Only {i.quantity} {i.unit} left (reorder level{" "}
                        {i.reorderLevel}).
                      </p>
                    </div>
                  ))}
                {customers
                  .filter((c) => c.inactiveDays >= 30)
                  .map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-[#ececec] bg-[#fafafa] p-4"
                    >
                      <p className="font-semibold text-[#111111]">
                        30d+ Inactive Client: {c.name}
                      </p>
                      <p className="mt-1 text-[#6e6e6e]">
                        Last visit {c.inactiveDays} days ago · Target via
                        Promotions tab.
                      </p>
                    </div>
                  ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setAlertsDrawerOpen(false);
                setSection("finance");
              }}
              className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white"
            >
              Manage Stock &amp; Alerts
            </button>
          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER DRAWER: ADD STAFF / BARBER ================= */}
      {addStaffDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleAddStaff}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Add Barber / Staff Account (MGT-01)
                </h3>
                <button
                  type="button"
                  onClick={() => setAddStaffDrawerOpen(false)}
                  aria-label="Close staff drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-staff-name"
                  className="text-xs font-medium text-[#111111]"
                >
                  Full Name *
                </label>
                <input
                  id="new-staff-name"
                  type="text"
                  required
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="e.g. Dalitso Mwanza"
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-staff-role"
                  className="text-xs font-medium text-[#111111]"
                >
                  Role (MGT-02)
                </label>
                <select
                  id="new-staff-role"
                  value={newStaffRole}
                  onChange={(e) =>
                    setNewStaffRole(
                      e.target.value as "Barber" | "Manager" | "Administrator"
                    )
                  }
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                >
                  <option value="Barber">Barber</option>
                  <option value="Manager">Manager</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-staff-spec"
                  className="text-xs font-medium text-[#111111]"
                >
                  Craft Specialty (MGT-03)
                </label>
                <input
                  id="new-staff-spec"
                  type="text"
                  value={newStaffSpecialty}
                  onChange={(e) => setNewStaffSpecialty(e.target.value)}
                  placeholder="e.g. VIP Cuts & Beard Sculpture"
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white hover:bg-[#d97706]"
            >
              Create Staff Account
            </button>
          </form>
        </div>
      )}

      {/* ================= SLIDE-OVER DRAWER: MANAGE BARBER / STAFF ================= */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleSaveEditedStaff}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Manage {editingStaff.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  aria-label="Close edit staff drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="ed-staff-name"
                  className="text-xs font-medium text-[#111111]"
                >
                  Full Name *
                </label>
                <input
                  id="ed-staff-name"
                  type="text"
                  required
                  value={editingStaff.name}
                  onChange={(e) =>
                    setEditingStaff((p) =>
                      p ? { ...p, name: e.target.value } : null
                    )
                  }
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="ed-staff-role"
                  className="text-xs font-medium text-[#111111]"
                >
                  Role (MGT-02)
                </label>
                <select
                  id="ed-staff-role"
                  value={editingStaff.role}
                  onChange={(e) =>
                    setEditingStaff((p) =>
                      p
                        ? {
                            ...p,
                            role: e.target.value as AdminStaff["role"],
                          }
                        : null
                    )
                  }
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                >
                  <option value="Barber">Barber</option>
                  <option value="Manager">Manager</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="ed-staff-spec"
                  className="text-xs font-medium text-[#111111]"
                >
                  Specialty / Description (MGT-03)
                </label>
                <input
                  id="ed-staff-spec"
                  type="text"
                  value={staffScheduleMap[editingStaff.id]?.specialty ?? ""}
                  onChange={(e) =>
                    setStaffScheduleMap((prev) => ({
                      ...prev,
                      [editingStaff.id]: {
                        specialty: e.target.value,
                        workingDays:
                          prev[editingStaff.id]?.workingDays ?? "Mon – Sat",
                      },
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="ed-staff-days"
                  className="text-xs font-medium text-[#111111]"
                >
                  Working Days &amp; Hours (BKG-12)
                </label>
                <input
                  id="ed-staff-days"
                  type="text"
                  value={
                    staffScheduleMap[editingStaff.id]?.workingDays ??
                    "Mon – Sat"
                  }
                  onChange={(e) =>
                    setStaffScheduleMap((prev) => ({
                      ...prev,
                      [editingStaff.id]: {
                        specialty:
                          prev[editingStaff.id]?.specialty ?? "Grooming",
                        workingDays: e.target.value,
                      },
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white hover:bg-[#d97706]"
            >
              Save Staff Changes
            </button>
          </form>
        </div>
      )}

      {/* ================= SLIDE-OVER DRAWER: ADD CUSTOMER / USER ================= */}
      {addCustomerDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleAddCustomer}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl"
          >
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#ececec] pb-4">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Add Customer / User (REG-01 / MGT-05)
                </h3>
                <button
                  type="button"
                  onClick={() => setAddCustomerDrawerOpen(false)}
                  aria-label="Close add customer drawer"
                  className="cursor-pointer rounded-xl border border-[#e5e5e5] p-2 text-[#525252]"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-cust-name"
                  className="text-xs font-medium text-[#111111]"
                >
                  Full Name *
                </label>
                <input
                  id="new-cust-name"
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g. Chisomo Banda"
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-cust-phone"
                  className="text-xs font-medium text-[#111111]"
                >
                  Malawian Phone Number *
                </label>
                <input
                  id="new-cust-phone"
                  type="tel"
                  required
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="+265 999 000 000"
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-cust-email"
                  className="text-xs font-medium text-[#111111]"
                >
                  Email (Optional)
                </label>
                <input
                  id="new-cust-email"
                  type="email"
                  value={newCustEmail}
                  onChange={(e) => setNewCustEmail(e.target.value)}
                  placeholder="client@example.com (optional)"
                  className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-cust-card"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Card Type
                  </label>
                  <select
                    id="new-cust-card"
                    value={newCustCardType}
                    onChange={(e) =>
                      setNewCustCardType(
                        e.target.value as "Digital QR" | "Physical Card"
                      )
                    }
                    className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                  >
                    <option value="Digital QR">Digital QR</option>
                    <option value="Physical Card">Physical Card</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-cust-ref"
                    className="text-xs font-medium text-[#111111]"
                  >
                    Referring Barber
                  </label>
                  <select
                    id="new-cust-ref"
                    value={newCustRefBarber}
                    onChange={(e) => setNewCustRefBarber(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 text-xs"
                  >
                    <option value="">Direct Join</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#111111] py-3 text-xs font-semibold text-white hover:bg-[#d97706]"
            >
              Add User &amp; Generate QR
            </button>
          </form>
        </div>
      )}

      {/* ================= CONFIRMATION MODAL ================= */}
      {confirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#e5e5e5] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                  confirmModal.tone === "warning"
                    ? "bg-[#fff7ed] text-[#e58e1a]"
                    : "bg-[#f2f2f2] text-[#111111]"
                }`}
              >
                {confirmModal.tone === "warning" ? (
                  <AlertTriangleIcon className="h-5 w-5" />
                ) : (
                  <CheckCircleIcon className="h-5 w-5" />
                )}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  {confirmModal.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6e6e6e]">
                  {confirmModal.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="cursor-pointer rounded-xl border border-[#e5e5e5] px-4 py-2.5 text-xs font-medium text-[#525252] hover:text-[#111111]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmModal.onConfirm;
                  setConfirmModal(null);
                  fn();
                }}
                className="cursor-pointer rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ALERT MODAL ================= */}
      {alertModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#e5e5e5] bg-white p-6 text-center shadow-2xl">
            <span
              className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full ${
                alertModal.tone === "warning"
                  ? "bg-[#fff7ed] text-[#e58e1a]"
                  : "bg-[#111111] text-white"
              }`}
            >
              {alertModal.tone === "warning" ? (
                <AlertTriangleIcon className="h-5 w-5" />
              ) : (
                <CheckCircleIcon className="h-5 w-5" />
              )}
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#111111]">
              {alertModal.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6e6e6e]">
              {alertModal.description}
            </p>
            <button
              type="button"
              onClick={() => setAlertModal(null)}
              className="mt-5 w-full cursor-pointer rounded-xl bg-[#111111] py-2.5 text-xs font-semibold text-white hover:bg-[#262626]"
            >
              OK
            </button>
          </div>
        </div>
      )}
      {/* Top-Right 5s Auto-Dismiss Instant Notifications */}
      <TopRightToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
