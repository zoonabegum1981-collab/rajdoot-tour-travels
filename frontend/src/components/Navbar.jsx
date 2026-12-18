import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageCircle, Menu, X } from "lucide-react";
import { LogoLockup } from "./Logo";
import { PHONE_DISPLAY, PHONE_TEL, generalMessage, waLink } from "@/lib/wa";

const LINKS = [
  { href: "#packages", label: "Tour Packages" },
  { href: "#fleet", label: "Cab Fleet" },
  { href: "#fare", label: "Fare Estimator" },
  { href: "#why", label: "Why Rajdoot" },
  { href: "#enquire", label: "Contact" },
];

const scrollTo = (e, href) => {
  e.preventDefault();
  const el = document.querySelector(href);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -70, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="navbar-container"
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "border-b border-white/10 bg-[#07090E]/85 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
        <a href="#top" onClick={(e) => scrollTo(e, "#top")} aria-label="Rajdoot Tour and Travels home" data-testid="navbar-brand-link">
          <LogoLockup />
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => scrollTo(e, l.href)}
              className="group relative text-[13px] font-medium text-zinc-300 hover:text-white"
            >
              {l.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-amber-400 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={`tel:${PHONE_TEL}`}
            data-testid="header-phone-cta"
            className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[13px] font-semibold text-zinc-200 transition-colors duration-200 hover:border-amber-400/50 hover:text-amber-300"
          >
            <Phone className="h-3.5 w-3.5" /> {PHONE_DISPLAY}
          </a>
          <a
            href={waLink(generalMessage)}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="header-whatsapp-cta"
            className="flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2 text-[13px] font-bold text-black shadow-[0_0_35px_-8px_rgba(245,158,11,0.6)] transition-transform duration-200 hover:scale-[1.04] hover:bg-amber-400"
          >
            <MessageCircle className="h-4 w-4" /> Book on WhatsApp
          </a>
        </div>

        <button
          className="rounded-lg border border-white/15 p-2 text-slate-100 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          data-testid="mobile-menu-button"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-b border-white/10 bg-[#07090E]/95 backdrop-blur-xl lg:hidden"
            data-testid="mobile-menu-panel"
          >
            <div className="flex flex-col gap-1 px-4 pb-6 pt-2">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => { scrollTo(e, l.href); setOpen(false); }}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-zinc-200 hover:bg-white/5 hover:text-amber-300"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-3 flex flex-col gap-2">
                <a href={`tel:${PHONE_TEL}`} data-testid="mobile-phone-cta" className="flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3 text-sm font-semibold text-zinc-200">
                  <Phone className="h-4 w-4" /> Call {PHONE_DISPLAY}
                </a>
                <a href={waLink(generalMessage)} target="_blank" rel="noopener noreferrer" data-testid="mobile-whatsapp-cta" className="flex items-center justify-center gap-2 rounded-full bg-amber-500 px-4 py-3 text-sm font-bold text-black">
                  <MessageCircle className="h-4 w-4" /> Book on WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
