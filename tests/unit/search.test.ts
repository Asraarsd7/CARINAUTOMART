import { describe, expect, it } from "vitest";
import data from "@/data/catalogue.json";
import { filterProducts } from "@/lib/catalogue-query";
import type { Catalogue } from "@/lib/types";

const cat = data as unknown as Catalogue;
const find = (q: string) => filterProducts(cat, { q });

describe("search", () => {
  it.each([
    ["dashcam", "dash-cams"], ["dash camera", "dash-cams"], ["head lamp", "lighting"], ["tire inflator", "tyre-care"], ["car stereo", "infotainment"], ["neck pillow", "seat-comfort"],
  ])("%s finds %s first", (q, category) => expect(find(q)[0]?.category).toBe(category));
  it("finds brands, model numbers with or without gaps, and small typos", () => {
    expect(find("pioneer").slice(0, 5).every((p) => p.brand === "Pioneer")).toBe(true);
    expect(find("a510")[0].slug).toBe("70mai-a510-dual-channel");
    expect(find("blaupumkt").length).toBeGreaterThan(0);
  });
  it("finds covers by car", () => expect(find("creta cover").some((p) => p.fitments.some((f) => f.model.includes("Creta")))).toBe(true));
  it("needs every word to match", () => expect(find("pioneer velvet cover")).toHaveLength(0));
  it("copes with odd input", () => {
    expect(find("zzzzqqqq")).toHaveLength(0);
    expect(find("%_'\";--<script>")).toHaveLength(0);
    expect(find("   ").length).toBe(175);
  });
});
