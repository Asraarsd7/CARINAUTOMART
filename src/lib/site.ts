import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { defaultSite, type SiteContent } from "@/data/site";
import { db, hasDb, isMissingTable } from "./db";

export const SITE_TAG = "site";

export async function readSite(): Promise<SiteContent> {
  if (!hasDb()) return defaultSite;
  try {
    const [row] = await db()<{ value: Partial<SiteContent> }[]>`select value from content where key = 'site'`;
    return { ...defaultSite, ...row?.value };
  } catch (e) {
    if (isMissingTable(e)) return defaultSite;
    throw e;
  }
}
const cached = unstable_cache(readSite, ["site-v1"], { tags: [SITE_TAG], revalidate: 3600 });
export const getSite = cache(async () => (hasDb() ? cached() : defaultSite));
