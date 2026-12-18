import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { FALLBACK_PACKAGES, REGIONS, inr } from "@/data/catalog";
import { Reveal, Eyebrow } from "./Reveal";
import { packageMessage, openWhatsApp } from "@/lib/wa";
import { Clock, CheckCircle, MessageCircle, Sparkles } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TiltCard = ({ pkg, index }) => {
  const ref = useRef(null);
  const rx = useRef(0);
  const ry = useRef(0);

  const onMouseMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ry.current = ((e.clientX - r.left) / r.width - 0.5) * 10;
    rx.current = ((e.clientY - r.top) / r.height - 0.5) * -8;
    ref.current.style.transform = `perspective(900px) rotateX(${rx.current}deg) rotateY(${ry.current}deg) translateY(-6px)`;
  };
  const onMouseLeave = () => {
    ref.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <motion.article
      ref={ref}
      data-testid={`package-card-${pkg.id}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D111A]/80 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7)] transition-[border-color,box-shadow] duration-300 hover:border-amber-500/40 hover:shadow-[0_0_45px_-10px_rgba(245,158,11,0.25)]"
      style={{ transformStyle: "preserve-3d", transition: "transform 0.25s ease-out, border-color 0.3s ease, box-shadow 0.3s ease" }}
    >
      <div className="relative h-52 overflow-hidden">
        <img
          src={pkg.image_url}
          alt={pkg.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D111A] via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-amber-400/40 bg-[#07090E]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300 backdrop-blur-md">
          {pkg.badge}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-zinc-400">
          <Clock className="h-3.5 w-3.5 text-amber-400/80" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em]">{pkg.duration}</span>
        </div>
        <h3 className="mt-3 font-editorial text-xl leading-snug text-white">{pkg.title}</h3>

        <ul className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {pkg.highlights.map((h) => (
            <li key={h} className="flex items-start gap-1.5 text-[12.5px] text-zinc-300">
              <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-5">
          <div>
            <p className="font-mono text-2xl font-semibold text-amber-400">{inr(pkg.price_inr)}</p>
            <p className="mt-0.5 text-[11px] text-zinc-500">{pkg.price_note}</p>
          </div>
          <button
            data-testid={`package-book-btn-${pkg.id}`}
            onClick={() => openWhatsApp(packageMessage(pkg))}
            className="flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-[13px] font-bold text-black transition-all duration-200 hover:scale-[1.04] hover:bg-amber-400"
          >
            <MessageCircle className="h-4 w-4" /> Enquire
          </button>
        </div>
      </div>
    </motion.article>
  );
};

const Packages = () => {
  const [items, setItems] = useState(FALLBACK_PACKAGES);
  const [region, setRegion] = useState("all");

  useEffect(() => {
    axios
      .get(`${API}/packages`)
      .then((res) => Array.isArray(res.data) && res.data.length && setItems(res.data))
      .catch(() => {});
  }, []);

  const visible = region === "all" ? items : items.filter((p) => p.region === region);

  return (
    <section id="packages" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-8 sm:py-28">
      <Reveal>
        <Eyebrow>Curated Experiences</Eyebrow>
        <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 className="max-w-xl font-editorial text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
            Himalayan &amp; Coastal <span className="italic text-amber-400">Tour Packages</span>
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Handcrafted itineraries featuring verified stays, scenic routes, dedicated chauffeurs,
            and 24/7 ground assistance.
          </p>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-2.5">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            data-testid={`package-tab-${r.id}`}
            onClick={() => setRegion(r.id)}
            className={`rounded-full border px-5 py-2.5 text-[13px] font-semibold transition-all duration-200 ${
              region === r.id
                ? "border-amber-400/60 bg-amber-500/10 text-amber-300"
                : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
            }`}
          >
            {r.label}
          </button>
        ))}
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3" data-testid="packages-grid">
        {visible.map((pkg, i) => (
          <TiltCard key={pkg.id} pkg={pkg} index={i} />
        ))}
      </div>

      <Reveal delay={0.15} className="mt-12 flex items-center justify-center gap-3 text-center">
        <Sparkles className="h-4 w-4 text-amber-400" />
        <p className="text-sm text-zinc-400">
          Custom itinerary in mind?{" "}
          <a href="#enquire" className="font-semibold text-amber-300 underline-offset-4 hover:underline">
            Tell us your route
          </a>{" "}
          — we build trips around your dates and budget.
        </p>
      </Reveal>
    </section>
  );
};

export default Packages;
