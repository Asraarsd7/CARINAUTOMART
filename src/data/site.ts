/**
 * Business facts, taken from the research archive (site pages dated December 2026).
 * These are the defaults. Once a database is connected, the admin's saved copy wins.
 */
export type Branch = { id: string; name: string; city: string; kind: "Showroom" | "Fitting point"; host: string | null; address: string; mapUrl: string };
export type Faq = { topic: string; q: string; a: string };
export type Service = { slug: string; name: string; summary: string; group: "Protect" | "Clean" | "Repair" };
export type Review = { name: string; date: string; text: string; about: string };

export type SiteContent = {
  announcement: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: { weekday: { open: string; close: string }; sunday: { open: string; close: string }; note: string };
  rating: { score: string; count: string; checkedOn: string };
  branches: Branch[];
  services: Service[];
  faqs: Faq[];
  reviews: Review[];
};

const maps = (query: string, placeId?: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}${placeId ? `&query_place_id=${placeId}` : ""}`;

export const defaultSite: SiteContent = {
  announcement: "Free delivery across Telangana, Andhra Pradesh, Karnataka, Tamil Nadu, Kerala and Puducherry",
  phone: "9676867570",
  whatsapp: "9381367570",
  email: "support@carinautomart.com",
  hours: {
    weekday: { open: "10:00", close: "21:00" },
    sunday: { open: "10:00", close: "15:00" },
    note: "Festival hours may change. Message us on WhatsApp before you drive in.",
  },
  rating: { score: "4.4", count: "1,092", checkedOn: "8 December 2026" },
  branches: [
    { id: "khammam", name: "Khammam", city: "Khammam", kind: "Showroom", host: null, address: "Wyra Road, beside National Mart, near Sri Sri Circle, Khammam, Telangana 507002", mapUrl: maps("Car In Automart, Wyra Road, Khammam") },
    { id: "banjara-hills", name: "Banjara Hills", city: "Hyderabad", kind: "Fitting point", host: "The Detailing Mafia", address: "D.No 8-2-120/86/9/A/44, Road No. 14, BNR Colony, Venkat Nagar, Banjara Hills, Hyderabad 500034", mapUrl: maps("The Detailing Mafia Banjara Hills", "ChIJt9rOf1KXyzsROXvk9ZruIJo") },
    { id: "madhapur", name: "Madhapur", city: "Hyderabad", kind: "Fitting point", host: "The Detailing Mafia", address: "Plot No. 445, Ayyappa Society, VIP Hills, Jaihind Enclave, Madhapur, Hyderabad 500081", mapUrl: maps("The Detailing Mafia Madhapur", "ChIJY2dkDeuRyzsRe59DNIV4qcM") },
    { id: "kompally", name: "Kompally", city: "Hyderabad", kind: "Fitting point", host: "The Detailing Mafia", address: "Plot No. 3 & 22, Dulapally Cross Roads, beside KTM Showroom, Kompally, Hyderabad 500100", mapUrl: maps("The Detailing Mafia Kompally", "ChIJe_pk_UWFyzsR099u0OCRAb8") },
  ],
  services: [
    { slug: "ppf", name: "Paint protection film (PPF)", summary: "A clear film applied over the car's paint.", group: "Protect" },
    { slug: "ceramic-coating", name: "Ceramic coating", summary: "A ceramic coat applied over the car's paint.", group: "Protect" },
    { slug: "teflon-coating", name: "Teflon coating", summary: "A Teflon coat applied over the car's paint.", group: "Protect" },
    { slug: "underbody-coating", name: "Anti-rust underbody coating", summary: "A coat on the underbody, against rust.", group: "Protect" },
    { slug: "foam-wash", name: "Foam wash", summary: "The car washed with foam.", group: "Clean" },
    { slug: "steam-wash", name: "Steam wash", summary: "The car washed with steam.", group: "Clean" },
    { slug: "interior-cleaning", name: "Interior deep cleaning", summary: "A deep clean of the inside of the car.", group: "Clean" },
    { slug: "denting-painting", name: "Denting and painting", summary: "Dents repaired and panels painted.", group: "Repair" },
    { slug: "wheel-alignment", name: "Wheel alignment", summary: "The wheels' angles set right.", group: "Repair" },
    { slug: "tyre-change", name: "Tyre change", summary: "Old tyres taken off and new ones put on.", group: "Repair" },
    { slug: "oil-change", name: "Oil change", summary: "The engine oil drained and refilled.", group: "Repair" },
  ],
  faqs: [
    { topic: "Buying", q: "How does pricing work?", a: "Where a product shows a price, that is what you pay, with GST included and free delivery. Where it says “price on enquiry”, send us your car model on WhatsApp and we reply with today's price." },
    { topic: "Buying", q: "Are the products genuine?", a: "Yes. We are an authorised dealer for Aozoom, Blaupunkt, Osram and Philips, and everything else we sell is a genuine, branded product too." },
    { topic: "Buying", q: "Do you match prices?", a: "Yes. If you have seen a lower price for the same product from an authorised Indian seller, send us the link on WhatsApp before you buy and we'll match it." },
    { topic: "Buying", q: "How can I pay?", a: "Online orders are paid when you place them, by UPI, card or net banking. We do not take cash on delivery." },
    { topic: "Buying", q: "Which dash cam should I choose?", a: "Start with how many cameras you want: front only, front and rear, or front, rear and cabin. Then look at resolution, GPS and parking mode. The dash cam page filters on all of these. If you are still unsure, tell us your car on WhatsApp." },
    { topic: "Fitting", q: "Do you fit what you sell?", a: "Yes, in store. We fit LED headlights, projector lenses and fog lights with beam aiming, and we install dash cams, at the Khammam showroom and our three Hyderabad fitting points. Online orders are for the product only." },
    { topic: "Fitting", q: "Will brighter LED headlights blind oncoming drivers?", a: "Aim matters more than wattage. A well-aimed low beam keeps its cut-off below the eye level of oncoming drivers, which is why we aim the beam when we fit. We sell white and warm-white lights only, not coloured ones." },
    { topic: "Fitting", q: "How do I know a car cover fits?", a: "Choose your car and we show only the covers listed for it by name. If your car is not named on a listing, we say so, and you can ask us on WhatsApp for the right size." },
    { topic: "Fitting", q: "Can I buy window film online?", a: "No. Window film is sold in store only. Tell us your car and we confirm the film, the shade and the price, within the rules for tinted glass in India." },
    { topic: "Delivery and returns", q: "Where do you deliver, and what does it cost?", a: "We ship free to Telangana, Andhra Pradesh, Karnataka, Tamil Nadu, Kerala and Puducherry. Orders leave within 1 working day. Delivery usually takes 1 to 3 days in Telangana and Andhra Pradesh, and 7 to 8 days in the other states." },
    { topic: "Delivery and returns", q: "Can I return or cancel an order?", a: "You can cancel for a full refund until we dispatch. If something arrives damaged, wrong or missing, tell us within 48 hours and send your unboxing video on WhatsApp. We do not take returns for a change of mind." },
    { topic: "Delivery and returns", q: "How do I claim warranty?", a: "The manufacturer's warranty card is in the box. Message us on WhatsApp with your order number and a photo of the card, and we'll guide you or handle it with the brand." },
    { topic: "Visiting", q: "Where are you?", a: "The showroom is on Wyra Road in Khammam, beside National Mart, near Sri Sri Circle. In Hyderabad we fit at The Detailing Mafia in Banjara Hills, Madhapur and Kompally." },
    { topic: "Visiting", q: "When are you open?", a: "Every day from 10 am to 9 pm, and on Sundays until 3 pm. Festival hours may change, so message us before you drive in. For the Hyderabad fitting points, book on WhatsApp first." },
  ],
  reviews: [
    { name: "Kamal", date: "August 2026", about: "LED headlights, Innova Crysta", text: "I went for Headlamps for Innova crysta,they suggested for LED lights having 2years warranty from company,price is little bit high 15k,but the result is 200% satisfied...never seen in my entire car world …" },
    { name: "Krishnarao", date: "February 2026", about: "Paint protection film", text: "After installing the PPF my car gets more effective looks aland ik so happy about their service thank you carin automate for ur valuable service" },
    { name: "Rahul", date: "March 2026", about: "LED headlights, Renault Duster", text: "Purchased the best LED headlights fomy Renault Duster 2019 model, happy with their products, one place to go for car accessories." },
  ],
};

export const SOCIALS = [
  { name: "Instagram", url: "https://www.instagram.com/car_in_automart/" },
  { name: "YouTube", url: "https://www.youtube.com/@carinautomart2029" },
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=100057659071679" },
  { name: "Threads", url: "https://www.threads.com/@car_in_automart" },
];

export const LEGAL = {
  entity: "Auto Lux",
  tradingAs: "Car In Automart",
  address: "Wyra Road, beside National Mart, near Sri Sri Circle, Khammam, Telangana 507002",
  gstin: "36BKWPM9472R3ZL",
  grievanceOfficer: "Mohammed Abdul Azeem, Founder",
  since: 2012,
};

export const GOOGLE_REVIEWS_URL = maps("Car In Automart, Wyra Road, Khammam");
export const AWARD = {
  title: "Most Promising Car Accessories Store, 2023",
  body: "Telangana Business Award, December 2023",
  url: "https://telanganatoday.com/khammams-car-in-automart-won-telangana-business-award-2023",
};
