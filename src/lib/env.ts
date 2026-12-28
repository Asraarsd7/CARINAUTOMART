import "server-only";

const read = (name: string) => process.env[name]?.trim() || null;

export const env = {
  get siteUrl() {
    const vercel = read("VERCEL_PROJECT_PRODUCTION_URL");
    return (read("SITE_URL") ?? (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
  },
  get databaseUrl() { return read("DATABASE_URL"); },
  get admin() {
    const email = read("ADMIN_EMAIL"), passwordHash = read("ADMIN_PASSWORD_HASH"), secret = read("SESSION_SECRET");
    return email && passwordHash && secret && secret.length >= 32 ? { email: email.toLowerCase(), passwordHash, secret } : null;
  },
  get razorpay() {
    const keyId = read("RAZORPAY_KEY_ID"), keySecret = read("RAZORPAY_KEY_SECRET");
    return keyId && keySecret ? { keyId, keySecret } : null;
  },
  get razorpayWebhookSecret() { return read("RAZORPAY_WEBHOOK_SECRET"); },
  get email() {
    const apiKey = read("RESEND_API_KEY"), from = read("EMAIL_FROM");
    return apiKey && from ? { apiKey, from, notify: read("SHOP_NOTIFY_EMAIL") } : null;
  },
};

/** Online payment needs somewhere to record the order as well as a gateway. */
export const checkoutReady = () => Boolean(env.razorpay && env.databaseUrl);
/** Enquiries must land somewhere a person will see them. */
export const enquiriesReady = () => Boolean(env.databaseUrl || env.email?.notify);
