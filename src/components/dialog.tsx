"use client";
import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

/** Tells the stylesheet how much of the screen is really visible, on-screen keyboard included. */
function trackVisibleArea(d: HTMLDialogElement) {
  const vv = window.visualViewport;
  if (!vv) return () => {};
  const fit = () => {
    // Pinch-zoom also shrinks the visual viewport; undo that part, so zooming never squeezes the dialog.
    d.style.setProperty("--visible-height", `${Math.round(vv.height * vv.scale)}px`);
    d.style.setProperty("--visible-top", `${vv.scale > 1.01 ? 0 : Math.max(0, Math.round(vv.offsetTop))}px`);
  };
  fit();
  vv.addEventListener("resize", fit);
  vv.addEventListener("scroll", fit);
  return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); };
}

/**
 * Native <dialog>: focus trapping, Escape, stacking and the inert background come from the browser.
 * The dialog is the flex column, so children size against it and never against a percentage height.
 */
export function Dialog({ open, onClose, label, kind, className = "", children, bare }: { open: boolean; onClose: () => void; label: string; kind: "full" | "drawer" | "panel"; className?: string; children: React.ReactNode; bare?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!open) { if (d.open) d.close(); return; }
    const release = trackVisibleArea(d);
    if (!d.open) d.showModal();
    // Runs inside the tap that opened the dialog, which is what lets iPadOS raise the keyboard.
    d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => { release(); document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} className={`${kind} bg-ivory text-ink ${className}`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {open && (bare ? children : (
        <>
          <div className="flex shrink-0 items-center justify-between border-b border-line py-2 pr-2 pl-5 sm:pl-7">
            <p className="title text-lg">{label}</p>
            <button type="button" onClick={onClose} className="grid size-12 place-items-center" aria-label="Close"><CloseIcon /></button>
          </div>
          {children}
        </>
      ))}
    </dialog>
  );
}
