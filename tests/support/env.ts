import path from "node:path";
import { scryptSync } from "node:crypto";

const salt = Buffer.from("test-only-salt!!");
export const ADMIN = { email: "owner@example.com", password: "test-only-password" };
export const SECRETS = { keyId: "rzp_test_mock", keySecret: "mock-key-secret", webhook: "mock-webhook-secret" };
export const TEST_DB = process.env.TEST_DATABASE_URL ?? "";
export const MAIL_LOG = process.env.MOCK_MAIL_LOG ?? path.resolve(".e2e/mail.jsonl");
export const PLAIN = "http://localhost:3101", FULL = "http://localhost:3102";

export const fullEnv = {
  SITE_URL: FULL, DATABASE_URL: TEST_DB, ADMIN_EMAIL: ADMIN.email, ADMIN_PASSWORD_HASH: `scrypt:${salt.toString("base64url")}:${scryptSync(ADMIN.password, salt, 64).toString("base64url")}`,
  SESSION_SECRET: "test-only-session-secret-0123456789abcdef", RAZORPAY_KEY_ID: SECRETS.keyId, RAZORPAY_KEY_SECRET: SECRETS.keySecret, RAZORPAY_WEBHOOK_SECRET: SECRETS.webhook,
  RESEND_API_KEY: "mock", EMAIL_FROM: "Shop <shop@example.com>", SHOP_NOTIFY_EMAIL: "inbox@example.com", MOCK_MAIL_LOG: MAIL_LOG,
};
const none = Object.fromEntries(Object.keys(fullEnv).map((k) => [k, ""]));
export const plainEnv = { ...none, SITE_URL: PLAIN };
