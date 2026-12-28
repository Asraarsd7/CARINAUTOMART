import { notFound } from "next/navigation";
/** Sends unknown addresses to the store's own 404, with its header and footer. */
export default function Missing() { notFound(); }
