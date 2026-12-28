"use client";
import Image from "next/image";
import { useState } from "react";
import { uploadImage } from "@/app/admin/actions";
import type { ProductImage } from "@/lib/types";
import { FieldError } from "./form";

/** Phone photos are often over the 4 MB upload limit, so large ones are shrunk in the browser first. */
async function shrink(file: File): Promise<Blob> {
  if (file.size < 1_500_000) return file;
  try {
    const bmp = await createImageBitmap(file), scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.9));
  } catch { return file; }
}

export function ImagesField({ name, initial, single }: { name: string; initial: ProductImage[]; single?: boolean }) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setError(null);
    for (const file of single ? [files[0]] : files) {
      try {
        const form = new FormData();
        form.set("file", await shrink(file), "photo");
        const res = await uploadImage(form);
        if ("error" in res) { setError(res.error); break; }
        setImages((all) => (single ? [res.image] : [...all, res.image]));
      } catch { setError("The upload did not finish. Check your connection and try again."); break; }
    }
    setBusy(false);
  }
  const set = (i: number, change: Partial<ProductImage>) => setImages((all) => all.map((x, j) => (j === i ? { ...x, ...change } : x)));
  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      {images.length > 0 && <ul className="border-t border-line">
        {images.map((img, i) => (
          <li key={img.src} className="flex gap-4 border-b border-line py-3">
            <div className="relative size-24 shrink-0 border border-line"><Image src={img.src} alt="" fill sizes="96px" className={img.kind === "cutout" ? "object-contain p-1.5" : "object-cover"} /></div>
            <div className="min-w-0 grow">
              {!single && <input className="field" aria-label={`Description of photo ${i + 1}`} placeholder="What the photo shows" value={img.alt} onChange={(e) => set(i, { alt: e.target.value })} />}
              <div className="flex flex-wrap gap-x-5 text-sm font-semibold">
                {!single && i > 0 && <button type="button" className="link min-h-11" onClick={() => setImages((all) => [img, ...all.filter((x) => x !== img)])}>Make main photo</button>}
                {!single && <button type="button" className="link min-h-11" onClick={() => set(i, { kind: img.kind === "cutout" ? "scene" : "cutout" })}>{img.kind === "cutout" ? "Fill the frame" : "Show whole on white"}</button>}
                <button type="button" className="link min-h-11 text-red" onClick={() => setImages((all) => all.filter((x) => x !== img))}>Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>}
      <FieldError name={name} />
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red">{error}</p>}
      <label className={`btn btn-line mt-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink ${busy ? "pointer-events-none opacity-50" : ""}`}>{busy ? "Uploading…" : single ? (images.length ? "Replace" : "Upload a logo") : "Add photos"}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple={!single} className="sr-only" disabled={busy} onChange={(e) => { void add(e.target.files); e.target.value = ""; }} /></label>
    </div>
  );
}
