#!/usr/bin/env node
// Prints the values for ADMIN_PASSWORD_HASH and SESSION_SECRET.
import { randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline/promises";

let password = process.env.PASSWORD;
if (!password) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  password = await rl.question("Admin password (12 characters or more): ");
  rl.close();
}
if (password.length < 12) { console.error("Use at least 12 characters."); process.exit(1); }
const salt = randomBytes(16);
console.log(`\nADMIN_PASSWORD_HASH=scrypt:${salt.toString("base64url")}:${scryptSync(password, salt, 64).toString("base64url")}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
