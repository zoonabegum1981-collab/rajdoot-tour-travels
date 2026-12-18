import { useEffect, useState } from "react";
import axios from "axios";
import { FALLBACK_FLEET, inr } from "@/data/catalog";
import { Reveal, Eyebrow } from "./Reveal";
import { vehicleMessage, openWhatsApp } from "@/lib/wa";
import { Users, Luggage, CheckCircle, MessageCircle, Car, Calculator, ShieldCheck } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DRIVER_ALLOWANCE_PER_DAY = 300;

const FleetCard = ({ vehicle, index }) => (
  <Reveal
    delay={index * 0.08}
    className={index === 0 ? "md:col-span-6 lg:col-span-4" : index === 1 ? "md:col-span-6 lg:col-span-5" : "lg:col-span-3"}
  >
    <article
      data-testid={`fleet-card-${vehicle.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D111A]/80 transition-[border-color,box-shadow] duration-300 hover:border-amber-500/40 hover:shadow-[0_0_45px_-10px_rgba(245,158,11,0.25)]"
    >
      <div className="relative h-44 overflow-hidden">
        <img src={vehicle.image_url} alt={vehicle.category} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D111A] via-transparent to-transparent" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-editorial text-lg text-white">{vehicle.category}</h3>
        <p className="mt-1 text-[12px] text-zinc-500">{vehicle.models}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-zinc-300">
          <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-amber-400/80" /> {vehicle.capacity.split("|")[0]}</span>
          <span className="flex items-center gap-1.5"><Luggage className="h-3.5 w-3.5 text-amber-400/80" /> {vehicle.capacity.split("|")[1]}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[12px]">
          <span className="rounded-md bg-amber-500/10 px-2.5 py-1 text-amber-300">{vehicle.per_km_label}</span>
          <span className="rounded-md bg-white/5 px-2.5 py-1 text-zinc-300">{vehicle.day_package_rate}</span>
        </div>
        <ul className="mt-4 flex-1 space-y-1.5">
          {vehicle.features.map((f) => (
            <li key={f} className="flex items-start gap-1.5 text-[12.5px] text-zinc-300">
              <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80" /> {f}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[12px] italic leading-relaxed text-zinc-500">Best for: {vehicle.recommended_for}</p>
        <button
          data-testid={`fleet-book-btn-${vehicle.id}`}
          onClick={() => openWhatsApp(vehicleMessage(vehicle, 250, 1, vehicle.per_km_rate * 250))}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-[13px] font-bold text-amber-300 transition-all duration-200 hover:bg-amber-500 hover:text-black"
        >
          <MessageCircle className="h-4 w-4" /> Book This Cab
        </button>
      </div>
    </article>
  </Reveal>
);

const FareEstimator = ({ fleet }) => {
  const [vehicleId, setVehicleId] = useState(fleet[1]?.id || fleet[0]?.id);
  const [distance, setDistance] = useState(320);
  const [days, setDays] = useState(2);

  const vehicle = fleet.find((v) => v.id === vehicleId) || fleet[0];
  const kmFare = (vehicle?.per_km_rate || 0) * distance;
  const allowance = DRIVER_ALLOWANCE_PER_DAY * days;
  const total = kmFare + allowance;

  return (
    <Reveal className="col-span-12 mt-4">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-[#0D131F] to-[#121A2A] p-7 sm:p-9" data-testid="fare-estimator">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-editorial text-xl text-white" id="fare">Quick Trip Fare Estimator</h3>
            <p className="text-[12px] text-zinc-400">Transparent math — per-km fare plus driver allowance. Indicative only.</p>
          </div>
        </div>

        <div className="mt-7 grid gap-7 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div>
              <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Vehicle</label>
              <select
                data-testid="fare-estimator-vehicle-select"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="field-dark appearance-none"
              >
                {fleet.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.category} — {v.per_km_label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fare-distance" className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                <span>Approx Trip Distance</span>
                <span className="text-amber-300">{distance} km</span>
              </label>
              <input
                id="fare-distance"
                type="range"
                min="50"
                max="1200"
                step="10"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
                data-testid="fare-estimator-distance-slider"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-amber-500"
              />
            </div>
            <div>
              <label htmlFor="fare-days" className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                <span>Trip Days</span>
                <span className="text-amber-300">{days} day{days > 1 ? "s" : ""}</span>
              </label>
              <input
                id="fare-days"
                type="range"
                min="1"
                max="10"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                data-testid="fare-estimator-days-slider"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-amber-500"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#07090E]/60 p-6">
            <div className="space-y-2 font-mono text-[13px] text-zinc-300">
              <div className="flex justify-between"><span>Per-km fare</span><span>{inr(kmFare)}</span></div>
              <div className="flex justify-between"><span>Driver allowance ({days}d)</span><span>{inr(allowance)}</span></div>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-base">
                <span className="uppercase tracking-[0.2em] text-zinc-400">Estimate</span>
                <span data-testid="fare-estimator-total-price" className="text-2xl font-semibold text-amber-400">{inr(total)}</span>
              </div>
            </div>
            <button
              data-testid="fare-estimator-whatsapp-btn"
              onClick={() => openWhatsApp(vehicleMessage(vehicle, distance, days, total))}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-black transition-all duration-200 hover:bg-amber-400 hover:scale-[1.02]"
            >
              <MessageCircle className="h-4 w-4" /> Confirm &amp; Book on WhatsApp
            </button>
          </div>
        </div>
      </div>
    </Reveal>
  );
};

const Fleet = () => {
  const [fleet, setFleet] = useState(FALLBACK_FLEET);
  useEffect(() => {
    axios
      .get(`${API}/fleet`)
      .then((res) => Array.isArray(res.data) && res.data.length && setFleet(res.data))
      .catch(() => {});
  }, []);

  return (
    <section id="fleet" className="mx-auto max-w-7xl px-4 py-24 sm:px-8 sm:py-28">
      <Reveal>
        <Eyebrow>Fleet &amp; Chauffeur Services</Eyebrow>
        <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 className="max-w-xl font-editorial text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
            Premium Cabs with <span className="italic text-amber-400">Mountain-Trained Drivers</span>
          </h2>
          <p className="flex max-w-md items-start gap-2 text-sm leading-relaxed text-zinc-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            Transparent per-km and day-package pricing. No hidden toll shocks, sanitized commercial
            cars, and zero cancellation panic.
          </p>
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-12">
        {fleet.map((v, i) => (
          <FleetCard key={v.id} vehicle={v} index={i} />
        ))}
        <FareEstimator fleet={fleet} />
      </div>

      <Reveal delay={0.1} className="mt-10 flex items-center justify-center gap-3 text-center">
        <Car className="h-4 w-4 text-amber-400" />
        <p className="text-sm text-zinc-400">
          Need a local drop or railway-station pickup? Every fare above includes fuel, tolls guidance
          and a verified commercial driver.
        </p>
      </Reveal>
    </section>
  );
};

export default Fleet;
