import { DESTINATIONS_MARQUEE } from "@/data/catalog";

const Marquee = () => (
  <section
    className="marquee overflow-hidden border-y border-amber-500/15 bg-[#0B0F17] py-5"
    data-testid="destination-marquee"
    aria-label="Destinations we cover"
  >
    <div className="marquee-track items-center gap-10 pr-10">
      {[...DESTINATIONS_MARQUEE, ...DESTINATIONS_MARQUEE].map((d, i) => (
        <span key={`${d}-${i}`} className="flex items-center gap-10" aria-hidden={i >= DESTINATIONS_MARQUEE.length}>
          <span className="whitespace-nowrap font-editorial text-sm uppercase tracking-[0.3em] text-zinc-400 sm:text-base">
            {d}
          </span>
          <span className="text-[9px] text-amber-500/70">&#9670;</span>
        </span>
      ))}
    </div>
  </section>
);

export default Marquee;
