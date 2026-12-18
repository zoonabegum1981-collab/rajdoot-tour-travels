import { useId } from "react";

export const LogoMark = ({ className = "h-9 w-9" }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path d="M8 40L8 8C8 8 18 8 24 8C30 8 36 12 36 18C36 24 30 28 24 28L8 28" stroke={`url(#rg-${id})`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 28L36 40" stroke={`url(#rg-${id})`} strokeWidth="4" strokeLinecap="round" />
      <path d="M16 40L28 20L40 40" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.8" />
      <circle cx="28" cy="20" r="2" fill="#F59E0B" />
      <defs>
        <linearGradient id={`rg-${id}`} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const LogoLockup = ({ dark = false }) => (
  <span className="flex items-center gap-3">
    <LogoMark className="h-10 w-10 shrink-0" />
    <span className="leading-tight">
      <span className={`block font-display text-[15px] font-bold tracking-wide ${dark ? "text-slate-950" : "text-slate-100"}`}>
        RAJDOOT
      </span>
      <span className="block font-mono text-[10px] uppercase tracking-[0.32em] text-amber-400/90">
        Tour &amp; Travels
      </span>
    </span>
  </span>
);
