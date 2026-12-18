import { LogoLockup } from "./Logo";
import { Reveal } from "./Reveal";
import { PHONE_TEL, PHONE_DISPLAY, generalMessage, waLink } from "@/lib/wa";
import { Phone, MessageCircle, MapPin, Clock, ArrowUpRight } from "lucide-react";

const LINKS = [
  { href: "#packages", label: "Tour Packages" },
  { href: "#fleet", label: "Cab Fleet" },
  { href: "#fare", label: "Fare Estimator" },
  { href: "#why", label: "Why Rajdoot" },
  { href: "#enquire", label: "Enquire Now" },
];

const Footer = () => {
  const scrollTo = (e, href) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -70, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="border-t border-white/10 bg-[#04060A] px-4 py-16 text-zinc-400 sm:px-8 sm:py-20" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.2fr_0.8fr_1fr]">
        <Reveal>
          <LogoLockup />
          <p className="mt-5 max-w-sm text-[13px] leading-relaxed">
            Your Travel Partner for Kashmir, Ladakh, Himachal, Vaishno Devi &amp; Pan-India
            expeditions — curated packages, premium cabs and drivers who know every switchback.
          </p>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.25em] text-amber-400/80">
            &quot;Your Travel Partner&quot;
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.28em] text-zinc-500">Explore</h3>
          <ul className="mt-5 space-y-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => scrollTo(e, l.href)}
                  className="group flex items-center gap-1.5 text-[13px] text-zinc-300 transition-colors duration-200 hover:text-amber-300"
                >
                  {l.label}
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.16}>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.28em] text-zinc-500">Talk to us</h3>
          <div className="mt-5 space-y-4 text-[13px]">
            <a href={`tel:${PHONE_TEL}`} data-testid="footer-phone-link" className="flex items-center gap-3 font-semibold text-amber-300 transition-colors duration-200 hover:text-amber-200">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10"><Phone className="h-4 w-4" /></span>
              {PHONE_DISPLAY}
            </a>
            <a href={waLink(generalMessage)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-zinc-300 transition-colors duration-200 hover:text-emerald-300">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400"><MessageCircle className="h-4 w-4" /></span>
              WhatsApp — replies in minutes
            </a>
            <p className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5"><MapPin className="h-4 w-4" /></span>
              <span>Jammu &amp; Kashmir, India — serving pickups across Jammu, Srinagar, Delhi, Chandigarh &amp; Amritsar</span>
            </p>
            <p className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5"><Clock className="h-4 w-4" /></span>
              24 Hours / 7 Days on-call support
            </p>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto mt-14 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-7 text-[12px] text-zinc-600 sm:flex-row">
        <p>© {new Date().getFullYear()} Rajdoot Tour &amp; Travels. All rights reserved.</p>
        <p className="font-mono uppercase tracking-[0.2em]">Crafted for the mountains</p>
      </div>
    </footer>
  );
};

export default Footer;
