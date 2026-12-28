import type { SVGProps } from "react";

const Icon = ({ children, ...p }: SVGProps<SVGSVGElement>) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true" {...p}>{children}</svg>
);
type P = SVGProps<SVGSVGElement>;
export const SearchIcon = (p: P) => <Icon {...p}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></Icon>;
export const CartIcon = (p: P) => <Icon {...p}><path d="M2.5 4H5l2.2 11h11l2-8H6" /><circle cx="8.5" cy="19.5" r="1.4" /><circle cx="16.8" cy="19.5" r="1.4" /></Icon>;
export const MenuIcon = (p: P) => <Icon {...p}><path d="M3.5 7h17M3.5 12h17M3.5 17h11" /></Icon>;
export const CloseIcon = (p: P) => <Icon {...p}><path d="m5.5 5.5 13 13m0-13-13 13" /></Icon>;
export const ArrowIcon = (p: P) => <Icon {...p}><path d="M4 12h15m-6-6 6 6-6 6" /></Icon>;
export const ChevronIcon = ({ className = "", ...p }: P) => <Icon width={14} height={14} className={`transition-transform ${className}`} {...p}><path d="m4 9 8 7 8-7" /></Icon>;
export const PlusIcon = (p: P) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const MinusIcon = (p: P) => <Icon {...p}><path d="M5 12h14" /></Icon>;
export const CheckIcon = (p: P) => <Icon {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;
export const PhoneIcon = (p: P) => <Icon {...p}><path d="M5 3.5h3.6l1.7 4.4-2.2 1.7a13 13 0 0 0 6.3 6.3l1.7-2.2 4.4 1.7V19a1.6 1.6 0 0 1-1.7 1.6C10.5 20 4 13.5 3.4 5.2A1.6 1.6 0 0 1 5 3.5Z" /></Icon>;
export const PinIcon = (p: P) => <Icon {...p}><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.4" /></Icon>;
export const FilterIcon = (p: P) => <Icon {...p}><path d="M3.5 7h9m4 0h4M3.5 17h4m4 0h9" /><circle cx="14.5" cy="7" r="2" /><circle cx="9.5" cy="17" r="2" /></Icon>;
export const WhatsAppIcon = (p: P) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2Zm0 18a8 8 0 0 1-4.2-1.2l-.3-.2-3 .8.8-3-.2-.3A8 8 0 1 1 12 20Zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.7.7-1 1.5-1 2.5.1 1 .5 2 1.2 3 1.2 1.7 2.7 3 4.5 3.7 1.7.7 2.3.7 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.7-.2Z" />
  </svg>
);
