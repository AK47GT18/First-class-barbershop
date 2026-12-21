export interface ServicePackage {
  id: string;
  slug: string;
  category: "Cuts" | "Wash & Kids" | "Treatments";
  title: string;
  subtitle: string;
  price: string;
  duration: string;
  image: string;
  featured?: boolean;
  includes: string[];
}

export interface BarberCut {
  title: string;
  service: string;
  price: string;
  image: string;
  clientName?: string;
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  experience: string;
  specialty: string;
  bio: string;
  image: string;
  instagram: string;
  cuts: BarberCut[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  service: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: "VIP & Basic Cuts" | "Treatments" | "The Studio";
  barber: string;
  image: string;
  aspect: "tall" | "wide" | "square";
  caption: string;
}

export const SITE_INFO = {
  name: "TIMO FIRST CLASS",
  fullName: "TIMO FIRST CLASS Barber Shop",
  tagline: "Blantyre’s Premier Grooming House",
  address: "Chirimba along M1 Road, Lunzu Stage",
  city: "Blantyre, Malawi",
  phone: "+265 997 029 155",
  email: "info@timofirstclass.com",
  facebook: "https://web.facebook.com/profile.php?id=61574223231833",
  facebookHandle: "TIMO First Class Barbershop",
  followers: "7,900+ Followers",
  logo: "/images/timo/timo-logo.webp",
  hours: [
    { days: "Mon – Sun", time: "07:00 – 20:00" },
    { days: "Parking", time: "Spacious & Secure" },
    { days: "Lounge", time: "Classy Waiting Area + Free WiFi" },
  ],
};

export const CRAFT_CARDS = [
  {
    id: "vip-cut",
    title: "VIP Cut",
    description:
      "A premium haircut with personalized styling, sharp razor detailing, and extra attention to detail.",
    tag: "Signature",
    duration: "45 min",
    image: "/images/timo/vip-twist.webp",
    href: "/packages#vip-cut",
  },
  {
    id: "facial-treatment",
    title: "Facial Treatment",
    description:
      "Revitalize your skin with our deep-cleansing and hydrating facial treatments in a hygienic environment.",
    tag: "Treatment",
    duration: "40 min",
    image: "/images/timo/facial-2.webp",
    href: "/packages#facial-treatment",
  },
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: "vip-cut",
    slug: "vip-cut",
    category: "Cuts",
    title: "VIP Cut",
    subtitle:
      "A premium haircut with personalized styling and extra attention to detail.",
    price: "MWK 5,000",
    duration: "45 min",
    image: "/images/timo/vip-twist.webp",
    featured: true,
    includes: [
      "Personal style & fade consultation",
      "Precision clipper & scissor sculpting",
      "Crisp razor hairline & neck detailing",
      "Premium styling finish",
    ],
  },
  {
    id: "basic-cut",
    slug: "basic-cut",
    category: "Cuts",
    title: "Basic Cut",
    subtitle:
      "A classic haircut, clean and sharp, perfect for any style.",
    price: "MWK 3,000",
    duration: "30 min",
    image: "/images/timo/beard-fade.webp",
    featured: true,
    includes: [
      "Classic taper or clean all-over trim",
      "Sharp neck & sideburn lineup",
      "Hygienic sanitized tools",
      "Quick brush-off & finish",
    ],
  },
  {
    id: "cut-and-wash",
    slug: "cut-and-wash",
    category: "Wash & Kids",
    title: "Cut and Wash",
    subtitle:
      "A refreshing haircut paired with a soothing wash for a complete grooming experience.",
    price: "MWK 5,000",
    duration: "45 min",
    image: "/images/timo/taper-beard.webp",
    featured: true,
    includes: [
      "Tailored haircut & fade",
      "Deep-cleansing soothing hair wash",
      "Scalp massage & warm towel",
      "Clean blow-dry & styling",
    ],
  },
  {
    id: "kids-cut",
    slug: "kids-cut",
    category: "Wash & Kids",
    title: "Kids Cut",
    subtitle:
      "Gentle and fun haircuts designed for kids, keeping them stylish and comfortable.",
    price: "MWK 2,000",
    duration: "25 min",
    image: "/images/timo/kids-fade.webp",
    includes: [
      "Patient, friendly barber care",
      "Clean classic or modern kids fade",
      "Comfortable seating & zero rush",
      "Neat hairline finish",
    ],
  },
  {
    id: "facial-treatment",
    slug: "facial-treatment",
    category: "Treatments",
    title: "Facial Treatment",
    subtitle:
      "Revitalize your skin with our deep-cleansing and hydrating facial treatments.",
    price: "MWK 10,000",
    duration: "40 min",
    image: "/images/timo/facial-2.webp",
    featured: true,
    includes: [
      "Warm steam pore preparation",
      "Deep-cleansing exfoliating scrub",
      "Hydrating & soothing facial mask",
      "Refreshing skin finish",
    ],
  },
  {
    id: "hair-conditioning",
    slug: "hair-conditioning",
    category: "Treatments",
    title: "Hair Conditioning",
    subtitle:
      "Nourish and strengthen your hair with our premium conditioning treatments.",
    price: "MWK 6,000",
    duration: "30 min",
    image: "/images/timo/tint-style.webp",
    includes: [
      "Nourishing moisture treatment",
      "Steam-assisted conditioning",
      "Relaxing scalp massage",
      "Soft, healthy shine finish",
    ],
  },
];

export const MASTER_BARBERS: Barber[] = [
  {
    id: "timo-master",
    name: "Timo Banda",
    role: "Founder & Master Barber",
    experience: "10+ Years",
    specialty: "VIP Cuts & Precision Fades",
    bio: "Founder of TIMO FIRST CLASS Barber Shop in Chirimba, Blantyre. Timo built the shop around hygiene, precision, and a welcoming atmosphere just 100m from the M1 road.",
    image: "/images/timo/vip-twist.webp",
    instagram: "@TIMOFirstclassbarbershop",
    cuts: [
      {
        title: "Twist Top & Skin Fade",
        service: "VIP Cut",
        price: "MWK 5,000",
        image: "/images/timo/vip-twist.webp",
        clientName: "Chisomo Banda",
      },
      {
        title: "Afro Taper Fade",
        service: "Basic Cut",
        price: "MWK 3,000",
        image: "/images/timo/afro-taper.webp",
        clientName: "Thabo Mwale",
      },
      {
        title: "Kids Fade & Part Line",
        service: "Kids Cut",
        price: "MWK 2,000",
        image: "/images/timo/kids-fade.webp",
        clientName: "Tadala Jr.",
      },
    ],
  },
  {
    id: "kondwani-phiri",
    name: "Kondwani Phiri",
    role: "Senior Fade Specialist",
    experience: "7 Years",
    specialty: "Skin Fades & Sharp Lineups",
    bio: "Known across Blantyre for surgical clipper transitions and crisp linework, Kondwani ensures every client leaves looking sharp and confident.",
    image: "/images/timo/striped-high-fade.webp",
    instagram: "@TIMOFirstclassbarbershop",
    cuts: [
      {
        title: "High Skin Fade",
        service: "VIP Cut",
        price: "MWK 5,000",
        image: "/images/timo/striped-high-fade.webp",
        clientName: "Pemphero Nkhoma",
      },
      {
        title: "Sharp Beard & Fade",
        service: "Cut and Wash",
        price: "MWK 5,000",
        image: "/images/timo/clean-beard-lineup.webp",
        clientName: "Kondwani Phiri",
      },
      {
        title: "Wave Fade Sculpt",
        service: "VIP Cut",
        price: "MWK 5,000",
        image: "/images/timo/wave-transform.webp",
        clientName: "Dalitso Kamanga",
      },
    ],
  },
  {
    id: "yamikani-chirwa",
    name: "Yamikani Chirwa",
    role: "Grooming & Treatment Specialist",
    experience: "6 Years",
    specialty: "Facial Treatments & Hair Conditioning",
    bio: "Combining classic barbering with restorative facial and hair conditioning care so you leave feeling refreshed from head to collar.",
    image: "/images/timo/blonde-design-fade.webp",
    instagram: "@TIMOFirstclassbarbershop",
    cuts: [
      {
        title: "Blonde Tint & Design",
        service: "Hair Conditioning",
        price: "MWK 6,000",
        image: "/images/timo/blonde-design-fade.webp",
        clientName: "Yamikani Chirwa",
      },
      {
        title: "Curly Crop & Part",
        service: "Cut and Wash",
        price: "MWK 5,000",
        image: "/images/timo/curly-part.webp",
        clientName: "Madalitso Phiri",
      },
      {
        title: "Deep-Cleansing Facial",
        service: "Facial Treatment",
        price: "MWK 10,000",
        image: "/images/timo/facial-2.webp",
        clientName: "Chisomo Banda",
      },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Chisomo Banda",
    role: "Blantyre Regular",
    quote:
      "TIMO FIRST CLASS is hands-down the cleanest barbershop in Chirimba. The VIP Cut is always sharp, and the waiting area with free WiFi makes every visit effortless.",
    rating: 5,
    service: "VIP Cut · MWK 5,000",
  },
  {
    id: "t2",
    name: "Dalitso Kamanga",
    role: "Business Owner",
    quote:
      "Right along the M1 road with spacious parking, zero hassle, and barbers who actually listen. My Cut and Wash never disappoints.",
    rating: 5,
    service: "Cut and Wash · MWK 5,000",
  },
  {
    id: "t3",
    name: "Thabo Mwale",
    role: "Architect",
    quote:
      "I bring my son for his Kids Cut while I get a Facial Treatment. Hygienic tools, welcoming vibe, and unbeatable prices in MWK.",
    rating: 5,
    service: "Facial Treatment · MWK 10,000",
  },
  {
    id: "t4",
    name: "Pemphero Nkhoma",
    role: "Marketing Lead",
    quote:
      "Open 7AM to 8PM every day of the week—super convenient before or after work. The Hair Conditioning leaves my hair feeling brand new.",
    rating: 5,
    service: "Hair Conditioning · MWK 6,000",
  },
  {
    id: "t5",
    name: "Takondwa Phiri",
    role: "Software Engineer",
    quote:
      "Clean Basic Cut at MWK 3,000 with first-class hygiene and attention to detail. Best value grooming in Blantyre.",
    rating: 5,
    service: "Basic Cut · MWK 3,000",
  },
  {
    id: "t6",
    name: "Mphatso Gondwe",
    role: "Creative Producer",
    quote:
      "From the classy waiting lounge to the precision razor finish, TIMO FIRST CLASS lives up to its name every single time.",
    rating: 5,
    service: "VIP Cut · MWK 5,000",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    question: "Where is TIMO FIRST CLASS Barber Shop located?",
    answer:
      "We are located in Blantyre Chirimba, along M1 Road, at Lunzu Stage—just 100m from the M1 road with a spacious, secure parking lot.",
  },
  {
    id: "faq-2",
    question: "What are your opening hours?",
    answer:
      "We are open Monday through Sunday from 7:00 AM to 8:00 PM (Mon – Sun: 7AM – 8PM) so you can book early mornings, lunch breaks, or evenings.",
  },
  {
    id: "faq-3",
    question: "How does the First Class Loyalty & QR system work?",
    answer:
      "Every 1,000 MWK spent earns 1 loyalty point. Collect 50 points to unlock a 50% discount on any service, plus earn 5 bonus points for feedback or inviting a friend.",
  },
  {
    id: "faq-4",
    question: "Do you offer Kids Cuts and skin/hair treatments?",
    answer:
      "Yes! Alongside our Basic Cut (MWK 3,000) and VIP Cut (MWK 5,000), we offer Kids Cuts (MWK 2,000), Cut and Wash (MWK 5,000), Hair Conditioning (MWK 6,000), and Facial Treatments (MWK 10,000).",
  },
  {
    id: "faq-5",
    question: "Do you have WiFi and parking while waiting?",
    answer:
      "Yes, we provide a classy waiting area with free WiFi and a spacious, secure parking lot right outside the shop.",
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    title: "TIMO FIRST CLASS Interior",
    category: "The Studio",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/hero-bg.webp",
    aspect: "wide",
    caption: "Our Blantyre Chirimba studio—illuminated mirrors, modern chairs, and lounge seating.",
  },
  {
    id: "g2",
    title: "Executive Barber Shop Front",
    category: "The Studio",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/shop-exterior-wide.webp",
    aspect: "wide",
    caption: "Located 100m off the M1 road at Lunzu Stage with spacious parking.",
  },
  {
    id: "g3",
    title: "Blonde Curly Top & Curved Design",
    category: "Treatments",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/blonde-design-fade.webp",
    aspect: "tall",
    caption: "Custom blonde tint paired with clean razor-etched side linework.",
  },
  {
    id: "g4",
    title: "Striped Cape High Skin Fade",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/striped-high-fade.webp",
    aspect: "square",
    caption: "High skin fade with crisp hairline precision.",
  },
  {
    id: "g5",
    title: "Curly Crop & Temple Part",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/curly-part.webp",
    aspect: "tall",
    caption: "Defined natural curls with a razor-sharp temple part.",
  },
  {
    id: "g6",
    title: "Sharp Beard & Fade Lineup",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/clean-beard-lineup.webp",
    aspect: "square",
    caption: "Seamless fade blended cleanly into a sculpted full beard.",
  },
  {
    id: "g7",
    title: "Textured Crop & Design",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/curly-temple-design.webp",
    aspect: "tall",
    caption: "Curly textured top with subtle curved temple detail.",
  },
  {
    id: "g8",
    title: "Classic Buzz & Taper",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/classic-buzz-taper.webp",
    aspect: "square",
    caption: "Clean, sharp everyday basic cut with natural temple fade.",
  },
  {
    id: "g9",
    title: "Low Taper & Sharp Edge",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/tool-cape-fade.webp",
    aspect: "tall",
    caption: "Clean low taper fade with razor-finished front line.",
  },
  {
    id: "g10",
    title: "Kids Before & After Fade",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/kids-before-after.webp",
    aspect: "square",
    caption: "Patient, gentle kids cut transformation in our Chirimba shop.",
  },
  {
    id: "g11",
    title: "Twist Top & Skin Fade",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/vip-twist.webp",
    aspect: "tall",
    caption: "Defined sponge twists paired with a crisp skin fade.",
  },
  {
    id: "g12",
    title: "Wave Fade Transformation",
    category: "VIP & Basic Cuts",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/wave-transform.webp",
    aspect: "square",
    caption: "Before and after clean low fade and sharp hairline sculpt.",
  },
  {
    id: "g13",
    title: "Deep-Cleansing Facial",
    category: "Treatments",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/facial-2.webp",
    aspect: "tall",
    caption: "Revitalizing facial treatment for clear, hydrated skin.",
  },
  {
    id: "g14",
    title: "First Class Finish",
    category: "The Studio",
    barber: "TIMO FIRST CLASS",
    image: "/images/timo/client-thumbs-up.webp",
    aspect: "square",
    caption: "Fresh out of the chair with a First Class seal of approval.",
  },
];

export const STUDIO_STATS = [
  { value: "7.9K+", label: "Facebook Community" },
  { value: "7AM–8PM", label: "Open Mon – Sun" },
  { value: "K2,000+", label: "Affordable Quality" },
  { value: "100m", label: "Off M1 Road · Free WiFi" },
];
