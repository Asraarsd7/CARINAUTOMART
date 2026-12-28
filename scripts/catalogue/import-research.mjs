#!/usr/bin/env node
/**
 * Rebuilds src/data/catalogue.json and public/media/catalogue from /research.
 *
 *   node scripts/catalogue/import-research.mjs [workdir]
 *
 * Unpacks the three research archives into a scratch directory, merges part-1
 * and part-2, cross-checks the catalogue export against the scraped product
 * pages, and writes docs/CATALOGUE-AUDIT.md. Exits non-zero if a curated
 * highlight does not match the source text.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { categories, curated, featured, gkgFitments } from "./curated.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const work = path.resolve(process.argv[2] ?? fs.mkdtempSync(path.join(os.tmpdir(), "carin-research-")));
const mediaOut = path.join(root, "public/media/catalogue");
const errors = [];

// ── 1. Unpack and merge ─────────────────────────────────────────────────────
const unzip = (zip, name) => {
  const dest = path.join(work, name);
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
    execFileSync("unzip", ["-q", path.join(root, "research", zip), "-d", dest]);
  }
  return dest;
};
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");

const parts = [unzip("part-1.zip", "part-1"), unzip("part-2.zip", "part-2")];
const merged = path.join(work, "merged");
const merge = { files: [0, 0], duplicates: 0, conflicts: [] };
parts.forEach((part, i) => {
  for (const file of walk(part)) {
    merge.files[i]++;
    const target = path.join(merged, path.relative(part, file));
    if (fs.existsSync(target)) {
      if (sha(target) === sha(file)) merge.duplicates++;
      else merge.conflicts.push(path.relative(part, file));
      continue;
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(file, target);
  }
});
const pages = path.join(merged, "carinautomart-business-research");
const exportDir = path.join(unzip("carinautomart-catalogue.zip", "catalogue"), "carinautomart-export");
const records = JSON.parse(fs.readFileSync(path.join(exportDir, "products.json"), "utf8"));

// ── 2. Helpers ──────────────────────────────────────────────────────────────
const rupees = (s) => Number(s.replace(/,/g, ""));
const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const MAKES = ["Audi", "BMW", "Citroën", "Honda", "Hyundai", "Jeep", "Kia", "Mahindra", "Maruti Suzuki", "Mercedes-Benz", "MG", "Nissan", "Renault", "Skoda", "Tata", "Toyota", "Volkswagen"];

function readPage(slug) {
  const file = path.join(pages, `shop-${slug}.txt`);
  if (!fs.existsSync(file)) return null;
  const all = fs.readFileSync(file, "utf8");
  const start = all.indexOf("Skip for now");
  const end = [all.indexOf("Just for fun", start), all.indexOf("Google reviews What", start)].filter((i) => i > 0).sort((a, b) => a - b)[0];
  return all.slice(start + "Skip for now".length, end).replace(/Open larger photo /g, "").trim();
}

const assetName = (url) => path.basename(url).replace(/-\d{2,4}-[0-9a-f]{8}\.webp$/, "").replace(/-[0-9a-f]{8}\.webp$/, "");

const imageCache = new Map();
function processImage(src, asset) {
  if (!imageCache.has(asset)) imageCache.set(asset, convertImage(src, asset));
  return imageCache.get(asset);
}
async function convertImage(src, asset) {
  // Transparent artwork is flattened to white so every cut-out behaves alike.
  const { data, info } = await sharp(src).flatten({ background: "#ffffff" }).raw().toBuffer({ resolveWithObject: true });
  const flat = () => sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } });
  const px = (x, y) => { const i = (y * info.width + x) * info.channels; return Math.min(data[i], data[i + 1], data[i + 2]); };
  const w = info.width - 1, h = info.height - 1;
  const white = (points) => points.filter(([x, y]) => px(x, y) >= 238).length / points.length;
  const corners = white([[2, 2], [w - 2, 2], [2, h - 2], [w - 2, h - 2]]);
  const edges = white(Array.from({ length: 101 }, (_, i) => [[(w * i / 100) | 0, 1], [(w * i / 100) | 0, h - 1], [1, (h * i / 100) | 0], [w - 1, (h * i / 100) | 0]]).flat());
  // A product on white may still touch an edge, so most of the border is enough.
  const cutout = (corners === 1 && edges > 0.6) || (corners >= 0.75 && edges > 0.8);
  let img = flat();
  // Cut-outs arrive with wildly different padding; trimming evens out their visual size.
  if (cutout) img = img.trim({ background: "#ffffff", threshold: 12 });
  const out = await img.webp({ quality: 88, effort: 4 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(mediaOut, `${asset}.webp`), out.data);
  const result = { src: `/media/catalogue/${asset}.webp`, width: out.info.width, height: out.info.height, kind: cutout ? "cutout" : "scene", sourceWidth: info.width };
  return result;
}

// ── 3. Products ─────────────────────────────────────────────────────────────
fs.rmSync(mediaOut, { recursive: true, force: true });
fs.mkdirSync(mediaOut, { recursive: true });

const audit = { notProducts: [], priceWithheld: [], noPhoto: [], lowRes: [], thin: [], notes: [], captionless: [], priceMismatch: [], missingPage: [], drafts: [] };
const products = [];
const seen = new Map();
const duplicates = [];

for (const r of records) {
  const legacy = r.product_url.split("/shop/")[1]?.replace(/\/$/, "");
  if (!legacy) { audit.notProducts.push(r); continue; }
  if (seen.has(legacy) || seen.has(`name:${r.name}`)) { duplicates.push(r.name); continue; }
  seen.set(legacy, true).set(`name:${r.name}`, true);

  const page = readPage(legacy);
  if (!page) audit.missingPage.push(legacy);
  const text = page ?? "";
  const cat = categories.find((c) => c.source === r.category);
  if (!cat) errors.push(`${legacy}: unknown category "${r.category}"`);

  const isCarmore = legacy.startsWith("carmore-");
  const extra = curated[legacy];
  if (!isCarmore && !legacy.startsWith("gkg-") && !extra) errors.push(`${legacy}: no curated entry`);

  // Type line, e.g. "4K dual-channel dash cam"
  const type = text.match(/ Type (.+?) (?:Brand|Listed for|SKU|Price) /)?.[1] ?? "";
  // Highlight chips sit between the last button label and the "Category" row.
  const chips = text.match(/(?:\(opens in a new tab\)|send the best price\.) (?!.*(?:opens in a new tab|send the best price))(.*?) ?Category /)?.[1]?.trim() ?? "";
  let highlights = extra?.h ?? [];
  let specs = extra?.s ?? [];
  let facets = extra?.f ?? {};
  const notes = [...(extra?.n ?? [])];

  let fitments = [], group = null, title = r.name, variant = null, fitmentNote = null;
  if (isCarmore) {
    const car = r.name.match(/\((.+)\)$/)[1];
    const make = MAKES.find((m) => car.startsWith(m + " "));
    if (!make) errors.push(`${legacy}: cannot read make from "${car}"`);
    const model = car.slice(make.length + 1);
    fitments = [{ make, model, listedAs: car }];
    group = "carmore-titan-shield";
    title = "CARMORE Titan Shield Car Cover";
    variant = car;
    highlights = ["4-layer shield", `Made for the ${model}`, "Mirror pockets", "Red and navy"];
    specs = [["Made for", car], ["Construction", "4-layer shield technology"], ["Mirrors", "Mirror pockets"], ["Colour", "Red and navy, two-tone"]];
  } else if (legacy.startsWith("gkg-")) {
    fitments = gkgFitments[legacy].map(([make, model, listedAs, yearFrom, yearTo]) => ({ make, model, listedAs, ...(yearFrom && { yearFrom, yearTo }) }));
    group = "gkg-velvet";
    title = "GKG Velvet Series Body Cover";
    variant = r.name.match(/Series \((.+)\)$/)[1];
    fitments.forEach((f) => { if (!r.name.includes(f.listedAs)) errors.push(`${legacy}: "${f.listedAs}" is not on the listing`); });
    if (/and others/.test(r.name)) fitmentNote = "The listing also says “and others”. If your car is not named here, ask us before you order.";
    if (/Citroen/.test(r.name)) { fitmentNote += " It names Citroën without a model, so tell us which one you have."; notes.push("Names Citroën without a model, so no Citroën is matched in the vehicle finder."); }
    specs = [["Listed for", variant]];
  } else if (legacy === "blaupunkt-jamaica-990-creta-2024") {
    fitments = [{ make: "Hyundai", model: "Creta", listedAs: "Hyundai Creta 2024", yearFrom: 2024, yearTo: 2024 }];
  }
  if (highlights.join(" ") !== chips) errors.push(`${legacy}: highlights differ from source\n    curated: ${highlights.join(" ")}\n    source:  ${chips}`);

  // Price: the export and the page must agree.
  const head = text.split("Notify me")[0];
  const pagePrice = head.match(/ ₹([\d,]+) MRP/)?.[1], pageMrp = head.match(/MRP ₹([\d,]+)/)?.[1];
  let price = r.price ? Number(r.price) : null;
  const mrp = pageMrp ? rupees(pageMrp) : null;
  if ((pagePrice ? rupees(pagePrice) : null) !== price) audit.priceMismatch.push(`${legacy}: export ${price}, page ${pagePrice}`);
  const sourcePrice = price;
  if (legacy === "carmore-titan-shield-car-cover-audi-a4") {
    notes.push(`Listed at ₹${price.toLocaleString("en-IN")} (MRP ₹${mrp.toLocaleString("en-IN")}), which looks like a placeholder. Price withheld until the business confirms it.`);
    audit.priceWithheld.push(legacy);
    price = null;
  }

  // Photos: share.jpg is the old site's social card, not a product photo.
  const captions = [...text.split(` ${type} ${r.name.split(" (")[0]}`)[0].matchAll(/Photo (\d+): (.*?)(?= Photo \d+: |$)/g)].map((m) => m[2]);
  const images = [];
  await Promise.all(r.image_source_urls.map((url, i) => /share\.jpg$/.test(url) ? null : processImage(path.join(exportDir, r.image_files[i]), assetName(url))));
  for (const [i, url] of r.image_source_urls.entries()) {
    if (/share\.jpg$/.test(url)) continue;
    const asset = assetName(url);
    const img = await processImage(path.join(exportDir, r.image_files[i]), asset);
    let alt = captions[images.length];
    if (alt) {
      const brandTail = r.brand || r.category;
      if (alt.endsWith(` ${brandTail}`)) alt = alt.slice(0, -brandTail.length - 1);
      alt = alt.replace(/, as shown by [^.]+\.?$/, "").replace(/, (the same velvet cover, )?from the shop's listing\.?$/, "").replace(/ \((?:faint brand watermark|small brand logo|text-heavy|text banner|transparent PNG|CNET[^)]*)\)/g, "").replace(/\.$/, "").trim();
    } else {
      alt = isCarmore ? `CARMORE Titan Shield cover in red and navy, listed for ${variant}` : r.name;
      if (!isCarmore && r.image_source_urls.length > 2) audit.captionless.push(`${legacy} #${images.length + 1}`);
    }
    if (img.sourceWidth < 600) audit.lowRes.push(`${asset} (${img.sourceWidth}px)`);
    images.push({ src: img.src, width: img.width, height: img.height, kind: img.kind, alt });
  }
  if (!images.length) audit.noPhoto.push(legacy);
  if (cat?.slug === "window-film") notes.push("Photos are general workshop images, not this shop's own work.");

  const slug = legacy.replace("citro-n", "citroen");
  const draft = legacy === "dachi-881-halogen-bulb-12v-27w";
  if (draft) notes.push("The live listing is titled “testing”. Kept as a draft until the name, price and stock are confirmed.");
  const thin = !isCarmore && specs.length === 0;
  if (thin) audit.thin.push(legacy);
  notes.forEach((n) => audit.notes.push([legacy, n]));
  if (draft) audit.drafts.push(legacy);

  products.push({
    slug, ...(slug !== legacy && { legacySlug: legacy }),
    name: draft ? "DACHI 881 Halogen Bulb, 12V 27W" : r.name, ...(draft && { sourceName: r.name }),
    title: draft ? "DACHI 881 Halogen Bulb, 12V 27W" : title, variant, group,
    brand: r.brand || null, category: cat?.slug, type: draft ? "Halogen bulb" : type,
    sku: r.sku || null, description: r.description,
    price, sourcePrice, mrp, currency: "INR",
    availability: cat?.slug === "window-film" ? "in_store" : price && /InStock$/.test(r.availability) ? "in_stock" : "enquire",
    stock: null, highlights, specs, facets, images, fitments, fitmentNote,
    featured: featured.includes(legacy) ? featured.indexOf(legacy) + 1 : null,
    status: draft ? "draft" : "published", notes,
  });
}
for (const s of Object.keys(curated)) if (!seen.has(s)) errors.push(`curated entry for unknown product ${s}`);

// ── 4. Site photography (own premises, own bays, press) ─────────────────────
const siteOut = path.join(root, "public/media/site");
fs.mkdirSync(siteOut, { recursive: true });
const best = {};
for (const f of fs.readdirSync(path.join(pages, "images"))) {
  const m = f.match(/^\d+-(.+?)-(?:(\d{3,4})-|full-)?[0-9a-f]{8}-webp$/);
  if (!m) continue;
  const p = path.join(pages, "images", f);
  const { width } = await sharp(p).metadata();
  if (!best[m[1]] || width > best[m[1]].width) best[m[1]] = { p, width };
}
const sitePhotos = ["work-thar", "work-bmw", "work-audi", "showroom-front", "showroom-angle", "gkg-cover-1", "press-award", "brand-aozoom", "brand-blaupunkt", "brand-osram", "brand-philips", "review-kamal-1", "review-bairu-1", "review-vikram-1", "review-vikram-2", "review-harish-2"];
const site = {};
for (const name of sitePhotos) {
  if (!best[name]) { errors.push(`missing site photo ${name}`); continue; }
  const out = path.join(siteOut, `${name}.webp`);
  let img = sharp(best[name].p);
  if (name.startsWith("brand-")) img = sharp(await img.trim({ background: "#ffffff", threshold: 12 }).png().toBuffer());
  const info = await img.webp({ quality: 88, effort: 4 }).toFile(out);
  site[name] = { src: `/media/site/${name}.webp`, width: info.width, height: info.height };
}
// Logo: knock out the white surround so it sits on any light surface.
{
  const { data, info } = await sharp(best["logo-wide"].p).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info; const stack = []; const done = new Uint8Array(W * H);
  const white = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) > 232;
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop(); if (done[i] || !white(i)) continue; done[i] = 1; data[i * 4 + 3] = 0;
    const x = i % W; if (x) stack.push(i - 1); if (x < W - 1) stack.push(i + 1); if (i >= W) stack.push(i - W); if (i < W * (H - 1)) stack.push(i + W);
  }
  const info2 = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).trim().webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(siteOut, "logo.webp"));
  site.logo = { src: "/media/site/logo.webp", width: info2.width, height: info2.height };
}

if (errors.length) { console.error(`\n${errors.length} error(s):\n- ${errors.join("\n- ")}`); process.exit(1); }

// ── 5. Write data ───────────────────────────────────────────────────────────
const dealers = ["Aozoom", "Blaupunkt", "Osram", "Philips"];
const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })).map((name) => ({
  slug: slugify(name), name, authorisedDealer: dealers.includes(name), logo: site[`brand-${slugify(name)}`] ?? null,
}));
fs.mkdirSync(path.join(root, "src/data"), { recursive: true });
fs.writeFileSync(path.join(root, "src/data/catalogue.json"), JSON.stringify({
  categories: categories.map(({ slug, name, blurb }, i) => ({ slug, name, blurb, position: i + 1 })), brands, products,
}, null, 1) + "\n");
fs.writeFileSync(path.join(root, "src/data/site-photos.json"), JSON.stringify(site, null, 1) + "\n");

// ── 6. Audit report ─────────────────────────────────────────────────────────
const priced = products.filter((p) => p.price);
const doubled = products.filter((p) => p.mrp && Math.abs(p.mrp / p.sourcePrice - 2) < 0.06);
const mrps = products.filter((p) => p.mrp);
const count = (key) => products.reduce((m, p) => ((m[p[key] ?? "(none)"] = (m[p[key] ?? "(none)"] ?? 0) + 1), m), {});
const list = (a) => (a.length ? a.map((x) => `- ${x}`).join("\n") : "- None");
const table = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`).join("\n");
fs.mkdirSync(path.join(root, "docs"), { recursive: true });
fs.writeFileSync(path.join(root, "docs/CATALOGUE-AUDIT.md"), `# Catalogue audit

Generated by \`npm run catalogue:import\`. Do not edit by hand.

## Records

| | |
|---|---|
| Records in the export | ${records.length} |
| Not a product (the old shop listing page, scraped as a product) | ${audit.notProducts.length} |
| Duplicate records | ${duplicates.length} |
| **Products imported** | **${products.length}** |
| Published | ${products.filter((p) => p.status === "published").length} |
| Held as draft | ${audit.drafts.length} |
| With a price shown | ${priced.length} |
| Price on enquiry | ${products.length - priced.length} |
| With a real SKU | ${products.filter((p) => p.sku).length} |
| Product pages cross-checked | ${products.length - audit.missingPage.length} |
| Export price disagrees with page price | ${audit.priceMismatch.length} |
| Unique product images used | ${imageCache.size} |

Research archives: part 1 held ${merge.files[0]} files and part 2 held ${merge.files[1]}. ${merge.duplicates} files appeared in both, with ${merge.conflicts.length} conflicts.

## By category

| Category | Products |
|---|---|
${table(count("category"))}

## By brand

| Brand | Products |
|---|---|
${table(count("brand"))}

## Needs a decision from the business

### 1. MRPs are not shown

${doubled.length} of ${mrps.length} listed MRPs are almost exactly twice the selling price, across unrelated brands. That pattern suggests they were calculated and not taken from the box. An MRP that differs from the printed one is a legal risk under the Legal Metrology and Consumer Protection rules, so the site shows the selling price only. The old figures are kept in the \`mrp\` field. Tick “MRP checked against the box” on a product in the admin to show it.

### 2. Price withheld

${list(audit.priceWithheld)}

### 3. Held as draft

${list(audit.drafts)}

### 4. Questions on individual products

${audit.notes.map(([s, n]) => `- \`${s}\`: ${n}`).join("\n")}

### 5. Details missing from every product

Country of origin, manufacturer or importer, and warranty length are not in the research for any product, although the shop's own terms say each product page states the first two. The product page shows these rows as soon as they are filled in through the admin.

## Missing photos (${audit.noPhoto.length})

The old site showed a drawing for these. The new site says plainly that there is no photo yet.

${list(audit.noPhoto)}

## Low-resolution photos (under 600 px, ${new Set(audit.lowRes).size})

${list([...new Set(audit.lowRes)])}

## Very thin listings (no specifications at all)

${list(audit.thin)}
`);
console.log(`Imported ${products.length} products, ${brands.length} brands, ${imageCache.size} images. Work dir: ${work}`);
