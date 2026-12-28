"use client";
import { useEffect, type RefObject } from "react";

/** After a rejected form, moves to the first field that needs fixing. */
export function useFocusError(form: RefObject<HTMLFormElement | null>, errors: Record<string, string> | undefined) {
  useEffect(() => {
    if (errors && Object.keys(errors).length) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [form, errors]);
}
