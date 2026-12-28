import { Fragment } from "react";

/** Keeps model numbers such as VREC-Z820DC on one line. */
export const ModelName = ({ children }: { children: string }) => children.split(" ").map((w, i) => (
  <Fragment key={i}>{i > 0 && " "}{w.includes("-") && w.length <= 12 ? <span className="whitespace-nowrap">{w}</span> : w}</Fragment>
));
