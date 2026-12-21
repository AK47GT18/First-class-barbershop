export interface AdminService {
  id: string;
  name: string;
  category: string;
  priceMwk: number;
  durationMin: number;
  active: boolean;
  soldCount: number;
}

export interface AdminCustomer {
  id: string;
  code: string;
  name: string;
  phone: string;
  email?: string;
  points: number;
  visits: number;
  lastVisit: string;
  inactiveDays: number;
  cardType: "Digital QR" | "Physical Card";
  referringBarber?: string;
}

export interface AdminStaff {
  id: string;
  name: string;
  role: "Barber" | "Manager" | "Administrator";
  active: boolean;
  referredCustomers: number;
  todaySalesMwk: number;
  monthSalesMwk: number;
  commissionPaid: boolean;
}

export interface AdminBooking {
  id: string;
  customer: string;
  barber: string;
  service: string;
  slot: string;
  amountMwk: number;
  paychanguRef: string;
  paychanguFeeMwk: number;
  status: "Confirmed" | "Pending (15m)" | "Completed" | "Cancelled" | "No-Show";
}

export interface AdminExpense {
  id: string;
  category: string;
  note: string;
  amountMwk: number;
  date: string;
}

export interface AdminStockItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
}

export interface AdminFeedback {
  id: string;
  customer: string;
  barber: string;
  rating: number;
  comment: string;
  date: string;
}

export interface AdminPromotion {
  id: string;
  title: string;
  audience: "All Customers" | "Inactive 30+ Days";
  channel: "Portal & Email";
  discount: string;
  dates: string;
  active: boolean;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  record: string;
}

export interface BusinessRules {
  mwkPerPoint: number;
  rewardCostPoints: number;
  rewardDiscountPercent: number;
  referralPoints: number;
  feedbackPoints: number;
  commissionPercent: number;
  expiryMonths: number;
  freeCancelHours: number;
}

export const INITIAL_RULES: BusinessRules = {
  mwkPerPoint: 1000,
  rewardCostPoints: 50,
  rewardDiscountPercent: 50,
  referralPoints: 5,
  feedbackPoints: 5,
  commissionPercent: 5,
  expiryMonths: 12,
  freeCancelHours: 3,
};

export const INITIAL_SERVICES: AdminService[] = [
  { id: "s1", name: "VIP Cut", category: "Cuts", priceMwk: 5000, durationMin: 45, active: true, soldCount: 340 },
  { id: "s2", name: "Basic Cut", category: "Cuts", priceMwk: 3000, durationMin: 30, active: true, soldCount: 412 },
  { id: "s3", name: "Cut and Wash", category: "Wash & Kids", priceMwk: 5000, durationMin: 45, active: true, soldCount: 285 },
  { id: "s4", name: "Kids Cut", category: "Wash & Kids", priceMwk: 2000, durationMin: 25, active: true, soldCount: 198 },
  { id: "s5", name: "Facial Treatment", category: "Treatments", priceMwk: 10000, durationMin: 40, active: true, soldCount: 164 },
  { id: "s6", name: "Hair Conditioning", category: "Treatments", priceMwk: 6000, durationMin: 30, active: true, soldCount: 129 },
];

export const INITIAL_CUSTOMERS: AdminCustomer[] = [
  { id: "c1", code: "FCB-8F92A1", name: "Chisomo Banda", phone: "+265 999 412 801", email: "chisomo@malawi.mw", points: 65, visits: 14, lastVisit: "Today, 09:15", inactiveDays: 0, cardType: "Digital QR", referringBarber: "Marcus Vance" },
  { id: "c2", code: "FCB-3D19C4", name: "Kondwani Phiri", phone: "+265 888 204 119", points: 42, visits: 9, lastVisit: "Yesterday", inactiveDays: 1, cardType: "Physical Card", referringBarber: "Julian Kane" },
  { id: "c3", code: "FCB-7A44E0", name: "Thabo Mwale", phone: "+265 991 773 540", email: "thabo.m@gmail.com", points: 110, visits: 22, lastVisit: "14 Nov 2026", inactiveDays: 36, cardType: "Digital QR", referringBarber: "Marcus Vance" },
  { id: "c4", code: "FCB-5C81B2", name: "Dalitso Kamanga", phone: "+265 881 550 932", points: 18, visits: 4, lastVisit: "12 Nov 2026", inactiveDays: 38, cardType: "Physical Card", referringBarber: "Elias Moreau" },
  { id: "c5", code: "FCB-9E20F7", name: "Yamikani Chirwa", phone: "+265 995 618 220", email: "y.chirwa@studio.mw", points: 54, visits: 11, lastVisit: "18 Dec 2026", inactiveDays: 2, cardType: "Digital QR" },
  { id: "c6", code: "FCB-1B63D9", name: "Pemphero Nkhoma", phone: "+265 884 319 044", points: 29, visits: 6, lastVisit: "19 Dec 2026", inactiveDays: 1, cardType: "Digital QR", referringBarber: "Julian Kane" },
];

export const INITIAL_STAFF: AdminStaff[] = [
  { id: "st1", name: "Marcus Vance", role: "Administrator", active: true, referredCustomers: 64, todaySalesMwk: 85000, monthSalesMwk: 1420000, commissionPaid: false },
  { id: "st2", name: "Julian Kane", role: "Barber", active: true, referredCustomers: 48, todaySalesMwk: 62000, monthSalesMwk: 1180000, commissionPaid: false },
  { id: "st3", name: "Elias Moreau", role: "Barber", active: true, referredCustomers: 39, todaySalesMwk: 54000, monthSalesMwk: 940000, commissionPaid: true },
  { id: "st4", name: "Tadala Gondwe", role: "Manager", active: true, referredCustomers: 12, todaySalesMwk: 0, monthSalesMwk: 210000, commissionPaid: true },
  { id: "st5", name: "Samson Kachepa", role: "Barber", active: false, referredCustomers: 19, todaySalesMwk: 0, monthSalesMwk: 310000, commissionPaid: true },
];

export const INITIAL_BOOKINGS: AdminBooking[] = [
  { id: "bk1", customer: "Chisomo Banda", barber: "Marcus Vance", service: "The Noir Full Ritual", slot: "Today · 10:30", amountMwk: 30000, paychanguRef: "PC-904812", paychanguFeeMwk: 750, status: "Confirmed" },
  { id: "bk2", customer: "Yamikani Chirwa", barber: "Julian Kane", service: "Executive Skin Fade", slot: "Today · 11:30", amountMwk: 18000, paychanguRef: "PC-904819", paychanguFeeMwk: 450, status: "Confirmed" },
  { id: "bk3", customer: "Kondwani Phiri", barber: "Elias Moreau", service: "Straight Razor Ritual", slot: "Today · 13:00", amountMwk: 14000, paychanguRef: "PC-904825", paychanguFeeMwk: 350, status: "Pending (15m)" },
  { id: "bk4", customer: "Pemphero Nkhoma", barber: "Marcus Vance", service: "Hair Cuts & Styling", slot: "Yesterday · 16:00", amountMwk: 15000, paychanguRef: "PC-904790", paychanguFeeMwk: 375, status: "Completed" },
  { id: "bk5", customer: "Thabo Mwale", barber: "Julian Kane", service: "Facial Scrubs", slot: "18 Dec · 14:00", amountMwk: 12000, paychanguRef: "PC-904744", paychanguFeeMwk: 300, status: "Cancelled" },
];

export const INITIAL_EXPENSES: AdminExpense[] = [
  { id: "ex1", category: "Supplies & Blades", note: "Japanese feather blades & eucalyptus oil", amountMwk: 145000, date: "19 Dec 2026" },
  { id: "ex2", category: "Utilities", note: "Electricity & high-speed fiber internet", amountMwk: 98000, date: "15 Dec 2026" },
  { id: "ex3", category: "Rent", note: "Shop studio monthly lease", amountMwk: 450000, date: "01 Dec 2026" },
];

export const INITIAL_STOCK: AdminStockItem[] = [
  { id: "sk1", name: "Japanese Feather Blades (100pk)", quantity: 4, unit: "boxes", reorderLevel: 5 },
  { id: "sk2", name: "Activated Charcoal Scrub", quantity: 14, unit: "jars", reorderLevel: 6 },
  { id: "sk3", name: "Cedar & Bergamot Beard Oil", quantity: 3, unit: "bottles", reorderLevel: 5 },
  { id: "sk4", name: "Botanical Keratin Mask", quantity: 11, unit: "tubs", reorderLevel: 4 },
];

export const INITIAL_FEEDBACK: AdminFeedback[] = [
  { id: "fb1", customer: "Chisomo Banda", barber: "Marcus Vance", rating: 5, comment: "Cleanest fade in town and QR check-in took two seconds.", date: "Today" },
  { id: "fb2", customer: "Yamikani Chirwa", barber: "Julian Kane", rating: 5, comment: "Redeemed my 50 points for 50% off—zero hassle at the counter.", date: "18 Dec 2026" },
  { id: "fb3", customer: "Kondwani Phiri", barber: "Elias Moreau", rating: 4, comment: "Hot towel razor shave was top class.", date: "16 Dec 2026" },
];

export const INITIAL_PROMOTIONS: AdminPromotion[] = [
  { id: "pr1", title: "30-Day Comeback: 20% Off Full Ritual", audience: "Inactive 30+ Days", channel: "Portal & Email", discount: "20% OFF", dates: "15 Dec – 31 Dec 2026", active: true },
  { id: "pr2", title: "Double Points Weekdays (Tue–Thu)", audience: "All Customers", channel: "Portal & Email", discount: "2x Points", dates: "01 Dec – 24 Dec 2026", active: true },
];

export const INITIAL_AUDIT_LOG: AuditEntry[] = [
  { id: "au1", timestamp: "20 Dec 2026 · 09:42", user: "Marcus Vance (Admin)", action: "BOOKING_CONFIRMED", record: "BK-904812 verified via PayChangu (30,000 MWK)" },
  { id: "au2", timestamp: "20 Dec 2026 · 09:18", user: "Julian Kane (Barber)", action: "QR_CHECK_IN", record: "Scanned FCB-8F92A1 (Chisomo Banda)" },
  { id: "au3", timestamp: "19 Dec 2026 · 17:05", user: "Marcus Vance (Admin)", action: "POINTS_REDEEMED", record: "-50 pts applied (50% off Executive Skin Fade)" },
  { id: "au4", timestamp: "19 Dec 2026 · 14:22", user: "Elias Moreau (Barber)", action: "WALKIN_REGISTERED", record: "Registered Pemphero Nkhoma + linked Physical Card" },
  { id: "au5", timestamp: "18 Dec 2026 · 11:10", user: "Tadala Gondwe (Manager)", action: "PRICE_UPDATED", record: "The Noir Full Ritual set to 30,000 MWK (future sales)" },
];

export const SALES_SERIES = [
  { day: "01 Dec", current: 185000, previous: 140000 },
  { day: "05 Dec", current: 240000, previous: 175000 },
  { day: "10 Dec", current: 295000, previous: 210000 },
  { day: "15 Dec", current: 270000, previous: 225000 },
  { day: "20 Dec", current: 365000, previous: 245000 },
];
