import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { MessageCircle, Compass, ChevronRight, Phone, MapPin, Navigation } from "lucide-react";
import { HERO_IMAGE, TRUST_METRICS } from "@/data/catalog";
import { PHONE_TEL, PHONE_DISPLAY, waLink } from "@/lib/wa";

const DustCanvas = () => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let raf;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);
    const parts = Array.from({ length: 44 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.7 + 0.4,
      s: Math.random() * 0.00028 + 0.00008,
      o: Math.random() * 0.5 + 0.12,
      d: Math.random() * Math.PI * 2,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.y -= p.s;
        p.d += 0.0045;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        ctx.beginPath();
        ctx.arc((p.x + Math.sin(p.d) * 0.012) * canvas.width, p.y * canvas.height, p.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251,191,36,${p.o})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
};

const MaskedLine = ({ children, delay }) => (
  <span className="block overflow-hidden pb-1">
    <motion.span
      className="block"
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.span>
  </span>
);

const FastTrackCard = () => {
  const submit = (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const pickup = f.pickup.value.trim() || "Not specified";
    const dest = f.destination.value.trim();
    const vehicle = f.vehicle.value;
    const msg = [
      "Namaste Rajdoot Tour & Travels! Quick quote request:",
      "",
      `*Pickup:* ${pickup}`,
      `*Destination:* ${dest || "Not specified"}`,
      `*Vehicle / Tour:* ${vehicle}`,
      "",
      "Please share your best fare on WhatsApp. Thank you!",
    ].join("\n");
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border border-amber-500/25 bg-[#0D111A]/85 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:p-7"
      data-testid="hero-fasttrack-form"
    >
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-emerald-300">Cabs available now</p>
      </div>
      <h3 className="mt-3 font-editorial text-xl text-white">Instant Cab &amp; Tour Fast-Track</h3>
      <p className="mt-1 text-[13px] text-zinc-400">Tell us your route — get a fare on WhatsApp within minutes.</p>

      <form onSubmit={submit} className="mt-5 space-y-3">
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/70" />
          <input name="pickup" className="field-dark pl-10" placeholder="Pickup — e.g. Jammu, Delhi, Chandigarh" data-testid="fasttrack-pickup-input" />
        </div>
        <div className="relative">
          <Navigation className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/70" />
          <input name="destination" className="field-dark pl-10" placeholder="Destination — e.g. Manali, Katra, Srinagar" data-testid="fasttrack-destination-input" />
        </div>
        <select name="vehicle" className="field-dark appearance-none" defaultValue="Sedan (4 seater)" data-testid="fasttrack-vehicle-select">
          <option>Sedan (4 seater)</option>
          <option>Luxury SUV (6-7 seater)</option>
          <option>Tempo Traveller (12-17 seater)</option>
          <option>Tour Package enquiry</option>
        </select>
        <button
          type="submit"
          data-testid="fasttrack-submit-btn"
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-black shadow-[0_0_40px_-10px_rgba(245,158,11,0.7)] transition-all duration-200 hover:bg-amber-400"
        >
          <MessageCircle className="h-4 w-4" />
          Check Availability on WhatsApp
          <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </form>
    </motion.div>
  );
};

const Hero = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 18 });
  const sy = useSpring(my, { stiffness: 55, damping: 18 });
  const bgX = useTransform(sx, (v) => v * -30);
  const bgY = useTransform(sy, (v) => v * -18);

  const onMouseMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const scrollTo = (e, href) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -70, duration: 1.5 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="top" onMouseMove={onMouseMove} className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Layer 1: parallax mountain */}
      <motion.div style={{ x: bgX, y: bgY }} className="absolute inset-0 scale-[1.12]">
        <img src={HERO_IMAGE} alt="Himalayan peak glowing at dusk" className="h-full w-full object-cover object-bottom" />
      </motion.div>
      {/* Layer 2: sunrise rim light */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07090E] via-[#07090E]/55 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_80%,rgba(245,158,11,0.16),transparent_65%)]" />
      <DustCanvas />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-4 pb-14 pt-32 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pt-36">
        <div data-testid="hero-main-headline">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mb-6 inline-flex items-center gap-3 rounded-full border border-amber-500/25 bg-amber-500/[0.06] px-4 py-2 backdrop-blur-sm"
          >
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-300 sm:text-[11px]">
              Welcome to Rajdoot Tour &amp; Travels — Your Travel Partner
            </span>
          </motion.div>

          <h1 className="font-display text-[clamp(2.4rem,6.4vw,5.4rem)] font-black uppercase leading-[1.04] tracking-tight text-white">
            <MaskedLine delay={0.25}>Crafted</MaskedLine>
            <MaskedLine delay={0.37}>Expeditions,</MaskedLine>
            <MaskedLine delay={0.49}>
              <span className="bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 bg-clip-text font-editorial normal-case italic text-transparent text-glow-amber">
                Unrivaled Roads.
              </span>
            </MaskedLine>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-6 max-w-xl text-[15px] leading-relaxed text-zinc-300 sm:text-base"
          >
            Curated North Indian tour packages &amp; round-the-clock luxury cabs. From Srinagar
            shikaras to Ladakh mountain passes — verified drivers, transparent INR pricing,
            and one direct WhatsApp line to the owner.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#enquire"
              onClick={(e) => scrollTo(e, "#enquire")}
              data-testid="hero-plan-trip-cta"
              className="group flex items-center gap-2.5 rounded-full bg-amber-500 px-7 py-4 text-sm font-bold text-black shadow-[0_0_50px_-12px_rgba(245,158,11,0.8)] transition-all duration-200 hover:scale-[1.03] hover:bg-amber-400"
            >
              <MessageCircle className="h-4 w-4" />
              Plan My Journey
              <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
            <a
              href="#packages"
              onClick={(e) => scrollTo(e, "#packages")}
              data-testid="hero-explore-cta"
              className="rounded-full border border-white/20 px-7 py-4 text-sm font-semibold text-zinc-100 backdrop-blur-sm transition-colors duration-200 hover:border-amber-400/60 hover:text-amber-300"
            >
              Explore Packages &amp; Fleet
            </a>
            <a
              href={`tel:${PHONE_TEL}`}
              data-testid="hero-call-badge"
              className="flex items-center gap-2 font-mono text-xs tracking-wider text-zinc-400 transition-colors duration-200 hover:text-amber-300"
            >
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              Direct booking: {PHONE_DISPLAY}
            </a>
          </motion.div>
        </div>

        <div className="lg:pl-6">
          <FastTrackCard />
        </div>
      </div>

      {/* stat band */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 1.05 }}
        className="relative z-10 border-t border-white/10 bg-[#07090E]/70 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-5 px-4 py-6 sm:px-8 md:grid-cols-4">
          {TRUST_METRICS.map((m) => (
            <div key={m.label} className="text-center md:text-left" data-testid="hero-stat-item">
              <p className="font-mono text-lg font-semibold text-amber-400 sm:text-xl">{m.value}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-zinc-400">{m.label}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
