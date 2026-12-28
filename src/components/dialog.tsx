"use client";
import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

/** Native <dialog>: focus trapping, Escape and inert background come from the browser. */
export function Dialog({ open, onClose, label, className, children, bare }: { open: boolean; onClose: () => void; label: string; className: string; children: React.ReactNode; bare?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} className={className} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {open && (bare ? children : (
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-line py-2 pr-2 pl-5">
            <p className="wide-sm text-lg">{label}</p>
            <button type="button" onClick={onClose} className="grid size-12 place-items-center" aria-label="Close"><CloseIcon /></button>
          </div>
          {children}
        </div>
      ))}
    </dialog>
  );
}
