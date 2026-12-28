import Link from "next/link";
import { LEGAL, type SiteContent } from "./site";
import { formatPhone } from "@/lib/format";

/**
 * Carried over from the business's own policies of 26 December 2026, with the
 * parts about features this site does not have (accounts, Google Analytics,
 * social sign-in) removed. The business must approve them before launch.
 */
const Contact = ({ site }: { site: SiteContent }) => <p>Call <a className="num" href={`tel:+91${site.phone}`}>{formatPhone(site.phone)}</a>, WhatsApp <a className="num" href={`https://wa.me/91${site.whatsapp}`}>{formatPhone(site.whatsapp)}</a> or write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>;
const Grievance = ({ site }: { site: SiteContent }) => <p>Grievance officer: {LEGAL.grievanceOfficer}, {formatPhone(site.phone)}, {site.email}. We acknowledge a complaint within 48 hours and resolve it within one month.</p>;

export const POLICIES: Record<string, { title: string; description: string; Body: (p: { site: SiteContent }) => React.ReactNode }> = {
  shipping: {
    title: "Shipping and delivery", description: "Where we deliver, how long it takes and what it costs.",
    Body: ({ site }) => <>
      <h2>Where we deliver</h2><p>Andhra Pradesh, Telangana, Karnataka, Tamil Nadu, Kerala and Puducherry. If we cannot reach your PIN code, checkout tells you before you pay.</p>
      <h2>When it leaves and when it arrives</h2><p>We hand orders to the courier within 1 working day. After that, delivery usually takes 1 to 3 days in Telangana and Andhra Pradesh, and 7 to 8 days in Karnataka, Tamil Nadu, Kerala and Puducherry.</p><p>We check larger orders before they go, usually the same day, and may call or message you to confirm.</p>
      <h2>What it costs</h2><p>Shipping is free on every order.</p>
      <h2>Tracking</h2><p>Your order page shows the courier and tracking number once your order ships. Find it with your order number and mobile number on <Link href="/track-order">Track an order</Link>.</p>
      <h2>Payment</h2><p>You pay when you order, by UPI, card or net banking. We do not take cash on delivery.</p>
      <h2>When the parcel arrives</h2><p>Check that the box is sealed and undamaged before you accept it. <b>Record a video while you open it</b>, from the sealed box to the product. We need that video for any claim that something is damaged, missing or wrong.</p>
      <h2>Questions</h2><Contact site={site} />
    </>,
  },
  returns: {
    title: "Returns, refunds and cancellations", description: "What to do if something is damaged, wrong, missing or faulty, and how to cancel.",
    Body: ({ site }) => <>
      <h2>Damaged, missing or wrong items</h2><p>Tell us within 48 hours of delivery on <Link href="/returns">Return or report a problem</Link>, and send your unboxing video on WhatsApp with your order number. Without a video of the parcel being opened, we may not be able to accept a claim for damage or a missing item.</p><p>We reply within one working day with how to send it back. You pay to send it, and we reimburse that once the return checks out.</p>
      <h2>Changed your mind</h2><p>We do not take returns for a change of mind. You can still cancel for a full refund until the order is dispatched.</p>
      <h2>Faulty after use</h2><p>Products carry the manufacturer&rsquo;s warranty, and the warranty card is in the box. To claim, message us on WhatsApp with your order number and a photo of the card. We guide you or handle it with the brand.</p>
      <h2>Refunds</h2><p>We refund within 3 to 5 business days of the item reaching us and being checked. The money goes back to the UPI, card or bank account you paid from. Your bank may take another 5 to 7 working days to show it.</p>
      <h2>Cancelling an order</h2><p>Message us on WhatsApp with your order number any time before dispatch for a full refund. If the parcel is booked but not yet collected, we stop it if we can. We may cancel an order we cannot verify or deliver, and refund anything you paid.</p>
      <h2>Contact and grievances</h2><Contact site={site} /><Grievance site={site} />
    </>,
  },
  terms: {
    title: "Terms of sale", description: "Who you are buying from and the terms that apply.",
    Body: ({ site }) => <>
      <h2>Who you are buying from</h2><p>This website is run by {LEGAL.entity}, trading as {LEGAL.tradingAs}, {LEGAL.address}. GSTIN {LEGAL.gstin}.</p><Contact site={site} />
      <h2>Prices and payment</h2><p>Prices are in Indian rupees and include GST. You pay the price shown at checkout, through Razorpay, by UPI, card or net banking. We never see or store your card details. We do not take cash on delivery. A GST invoice comes with your order.</p>
      <h2>Price guarantee</h2><p>If you have seen a lower price for the same product from an authorised Indian seller, send us the link on WhatsApp before you buy and we&rsquo;ll match it.</p>
      <h2>Your order</h2><p>An order is accepted when we confirm it by email or message. We check larger orders before they ship and may call you. We may cancel an order if a product is out of stock, a price was shown wrongly, or we cannot verify or deliver it. Anything you paid is refunded in full.</p>
      <h2>Products and fitting</h2><p>Descriptions, photos and specifications come from the manufacturers. Online orders are for products only and do not include fitting. We fit in store, at a price we agree with you first.</p>
      <h2>Delivery, returns and refunds</h2><p>Our <Link href="/policies/shipping">shipping</Link> and <Link href="/policies/returns">returns</Link> pages are part of these terms.</p>
      <h2>Warranty</h2><p>The manufacturer&rsquo;s warranty card is in the box. To claim, message us on WhatsApp with your order number and a photo of the card.</p>
      <h2>Our responsibility</h2><p>We are responsible for delivering what you ordered, as described. We are not responsible for loss caused by fitting done elsewhere or by misuse. Nothing here limits your rights under the Consumer Protection Act, 2019.</p>
      <h2>Grievances</h2><Grievance site={site} />
      <h2>Law</h2><p>These terms follow the laws of India. The courts at Khammam decide any dispute.</p>
    </>,
  },
  privacy: {
    title: "Privacy", description: "What we collect, why, and what you can ask of us.",
    Body: ({ site }) => <>
      <p>{LEGAL.entity} runs this website. This page says what we collect, why, and what you can ask of us under the Digital Personal Data Protection Act, 2023.</p>
      <h2>What we collect, and why</h2>
      <ul>
        <li><b>When you order:</b> your name, mobile number, email, delivery address, the products, and your car if you tell us. We use them to deliver your order, keep you informed, invoice you and handle returns. Razorpay collects your payment details directly. We never see your card number or UPI PIN.</li>
        <li><b>When you send a form:</b> your name, mobile number and message, to answer you.</li>
        <li><b>When you message or call us:</b> what you send, to answer you.</li>
        <li><b>To stop abuse of our forms:</b> your IP address, for a few minutes.</li>
      </ul>
      <p>We do not sell your data, and this website carries no advertising or analytics trackers.</p>
      <h2>Kept on your own device</h2><p>Your cart and the car you choose are stored in your browser and not sent to us until you use them. Razorpay&rsquo;s checkout sets its own cookies to keep payments secure.</p>
      <h2>Who else sees it</h2><p>Only those who need it: Razorpay for payment, the courier that delivers your parcel, our email provider for order emails, and the companies that host this website and its database.</p>
      <h2>How long we keep it</h2><p>Order records are kept for eight years because tax law requires it. Return videos and messages are deleted when the matter is closed, unless a dispute needs them.</p>
      <h2>Your choices</h2><p>You can ask us to see, correct or delete your data, except what the law makes us keep. Complain to us first: {LEGAL.grievanceOfficer}, {site.email}, {formatPhone(site.phone)}. If we do not resolve it, you may go to the Data Protection Board of India.</p>
    </>,
  },
};
