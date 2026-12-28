export const waLink = (tenDigits: string, text: string) => `https://wa.me/91${tenDigits}?text=${encodeURIComponent(text)}`;

export const productMessage = (name: string, url: string, vehicle?: string | null) =>
  `Hi, I'd like the price and availability of:\n${name}\n${url}${vehicle ? `\n\nMy car: ${vehicle}` : "\n\nMy car: "}`;

export const cartMessage = (lines: { name: string; variant: string | null; quantity: number }[], total: string) =>
  `Hi, I'd like to order:\n${lines.map((l) => `• ${l.quantity} x ${l.name}${l.variant ? ` (${l.variant})` : ""}`).join("\n")}\n\nTotal on the website: ${total}\nMy PIN code: `;
