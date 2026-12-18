import { motion } from "framer-motion";
import { Reveal, Eyebrow } from "./Reveal";
import { TESTIMONIALS, HIGHWAY_IMAGE } from "@/data/catalog";
import { ShieldCheck, Clock, IndianRupee, Route, Star, Quote } from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Verified commercial fleet",
    text: "Every cab is permitted, sanitized and driven by a hill-certified professional — never an amateur detour.",
  },
  {
    icon: Clock,
    title: "24x7 on-call support",
    text: "One WhatsApp message reaches the owner directly. No IVR queues, no call-centre runaround, day or night.",
  },
  {
    icon: IndianRupee,
    title: "Transparent INR pricing",
    text: "Per-km rates and day packages published upfront. The fare we quote is the fare you pay.",
  },
  {
    icon: Route,
    title: "Routes we know by heart",
    text: "Kashmir, Ladakh, Himachal and Vaishno Devi circuits — planned around weather, darshan timings and light.",
  },
];

const WhyRajdoot = () => (
  <section id="why" className="relative overflow-hidden py-24 sm:py-28">
    <div className="absolute inset-0">
      <img src={HIGHWAY_IMAGE} alt="" aria-hidden="true" className="h-full w-full object-cover opacity-[0.14]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#07090E] via-[#07090E]/80 to-[#07090E]" />
    </div>

    <div className="relative mx-auto grid max-w-7xl gap-16 px-4 sm:px-8 lg:grid-cols-[0.95fr_1.05fr]">
      <div>
        <Reveal>
          <Eyebrow>Why Rajdoot</Eyebrow>
          <h2 className="mt-4 font-editorial text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
            The last travel partner <span className="italic text-amber-400">you will ever need</span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-400">
            A family-run desk that answers at midnight, remembers your driver&apos;s name, and treats
            your parents&apos; yatra like its own.
          </p>
        </Reveal>

        <div className="mt-10 space-y-7">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.07} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/[0.07] text-amber-400">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-white">{f.title}</h3>
                <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-zinc-400">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="space-y-6 lg:pt-14">
        {TESTIMONIALS.map((t, i) => (
          <motion.figure
            key={t.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
            data-testid="testimonial-card"
            className="rounded-2xl border border-white/10 bg-[#0D111A]/80 p-7 backdrop-blur-sm transition-colors duration-300 hover:border-amber-500/30"
          >
            <Quote className="h-5 w-5 text-amber-500/60" />
            <blockquote className="mt-3 text-[14px] leading-relaxed text-zinc-200">{t.quote}</blockquote>
            <figcaption className="mt-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">{t.trip}</p>
              </div>
              <div className="flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </div>
  </section>
);

export default WhyRajdoot;
