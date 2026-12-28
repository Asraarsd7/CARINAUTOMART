import "server-only";
import postgres from "postgres";
import { env } from "./env";

type Sql = ReturnType<typeof postgres>;
const store = globalThis as unknown as { __carinSql?: Sql };

export const hasDb = () => env.databaseUrl !== null;

/** `prepare: false` keeps this compatible with pooled connections (Neon, Supabase). */
export function db(): Sql {
  if (!env.databaseUrl) throw new Error("DATABASE_URL is not set");
  return (store.__carinSql ??= postgres(env.databaseUrl, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10, onnotice: () => {} }));
}

/** 42P01: the table does not exist yet, i.e. migrations have not been run. */
export const isMissingTable = (e: unknown) => (e as { code?: string })?.code === "42P01";
