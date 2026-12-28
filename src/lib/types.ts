export type ProductImage = { src: string; width: number; height: number; kind: "cutout" | "scene"; alt: string };

export type Fitment = {
  make: string;
  model: string;
  /** The wording on the original listing, e.g. "New Ertiga". */
  listedAs: string;
  yearFrom?: number;
  yearTo?: number;
};

export type Availability = "in_stock" | "out_of_stock" | "enquire" | "in_store";

export type Product = {
  slug: string;
  legacySlug?: string | null;
  name: string;
  title: string;
  variant: string | null;
  group: string | null;
  brand: string | null;
  category: string;
  type: string;
  sku: string | null;
  description: string;
  /** Whole rupees, GST included. Null means price on enquiry. */
  price: number | null;
  mrp: number | null;
  mrpVerified?: boolean;
  availability: Availability;
  /** Null means stock is not counted. */
  stock: number | null;
  highlights: string[];
  specs: [string, string][];
  facets: Record<string, string[]>;
  images: ProductImage[];
  fitments: Fitment[];
  fitmentNote: string | null;
  featured: number | null;
  status: "published" | "draft";
  countryOfOrigin?: string | null;
  manufacturer?: string | null;
  warranty?: string | null;
  notes: string[];
};

export type Category = { slug: string; name: string; blurb: string; position: number };
export type Brand = { slug: string; name: string; authorisedDealer: boolean; logo: { src: string; width: number; height: number } | null };
export type Catalogue = { categories: Category[]; brands: Brand[]; products: Product[] };

export type Vehicle = { make: string; model: string; year?: number | null };

export type OrderStatus = "received" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type OrderItem = { slug: string; name: string; variant: string | null; price: number; quantity: number; image: string | null };
export type Address = { line1: string; line2?: string; city: string; state: string; pincode: string };
export type Order = {
  id: string;
  number: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  total: number;
  customerName: string;
  phone: string;
  email: string;
  address: Address;
  vehicle: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  courier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  adminNote: string | null;
  createdAt: Date;
  paidAt: Date | null;
};

export const ENQUIRY_KINDS = ["product", "service", "callback", "return", "general"] as const;
export type EnquiryKind = (typeof ENQUIRY_KINDS)[number];
export type Enquiry = {
  id: string;
  kind: EnquiryKind;
  name: string;
  phone: string;
  email: string | null;
  vehicle: string | null;
  subject: string | null;
  message: string;
  status: "new" | "in_progress" | "closed";
  adminNote: string | null;
  createdAt: Date;
};
