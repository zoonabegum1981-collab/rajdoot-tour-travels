import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import axios from "axios";
import { Reveal, Eyebrow } from "./Reveal";
import { buildEnquiryMessage, openWhatsApp, PHONE_TEL, PHONE_DISPLAY, generalMessage, waLink } from "@/lib/wa";
import { MessageCircle, Phone, CheckCircle2, Send, CalendarDays, Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SERVICE_OPTIONS = [
  "Tour Package (Custom Itinerary)",
  "Outstation Cab / Taxi Hire",
  "Airport / Railway Station Pickup",
  "Maa Vaishno Devi Yatra Special",
  "Corporate / Group Travel",
];

const Enquire = () => {
  const [form, setForm] = useState({
    fullName: "", phone: "", serviceType: SERVICE_OPTIONS[0],
    destination: "", travelDate: "", passengers: 2, notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    if (form.fullName.trim().length < 2) { toast.error("Please enter your full name"); return false; }
    const digits = form.phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) { toast.error("Please enter a valid 10-digit Indian mobile number"); return false; }
    if (form.destination.trim().length < 3) { toast.error("Please tell us your destination or route"); return false; }
    return true;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const payload = {
      full_name: form.fullName.trim(),
      phone: form.phone.replace(/\D/g, "").slice(-10),
      service_type: form.serviceType,
      destination: form.destination.trim(),
      travel_date: form.travelDate || null,
      passengers: Number(form.passengers) || 1,
      notes: form.notes.trim() || null,
    };
    const message = buildEnquiryMessage(form);

    axios
      .post(`${API}/enquiries`, payload)
      .then(() => toast.success("Enquiry saved — opening WhatsApp now"))
      .catch(() => toast.error("Could not save enquiry, but WhatsApp booking still works"));

    openWhatsApp(message);
    setSubmitted(true);
    setSubmitting(false);
  };

  return (
    <section id="enquire" className="mx-auto max-w-5xl px-4 py-24 sm:px-8 sm:py-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-[#0D121D]/90 p-7 shadow-2xl shadow-black/80 backdrop-blur-2xl sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="success"
                data-testid="enquiry-success-panel"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="py-10 text-center"
              >
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h3 className="mt-6 font-editorial text-2xl text-white sm:text-3xl">Enquiry ready, {form.fullName.split(" ")[0]}!</h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
                  WhatsApp should have opened with your details pre-filled — just hit send.
                  Didn&apos;t open? Use the buttons below.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    data-testid="enquiry-resend-whatsapp-btn"
                    onClick={() => openWhatsApp(buildEnquiryMessage(form))}
                    className="flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-black transition-all duration-200 hover:bg-amber-400"
                  >
                    <MessageCircle className="h-4 w-4" /> Open WhatsApp Again
                  </button>
                  <a
                    href={`tel:${PHONE_TEL}`}
                    data-testid="enquiry-success-call-btn"
                    className="flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors duration-200 hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Phone className="h-4 w-4" /> Or call {PHONE_DISPLAY}
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
                <Eyebrow>Start Your Journey</Eyebrow>
                <h2 className="mt-4 font-editorial text-3xl leading-tight text-white sm:text-4xl">
                  Tell us the trip. <span className="italic text-amber-400">We&apos;ll reply on WhatsApp.</span>
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
                  Fill this and your enquiry opens directly in WhatsApp to <span className="font-semibold text-zinc-200">{PHONE_DISPLAY}</span> —
                  with your name, trip details and phone number pre-typed.
                </p>

                <form onSubmit={submit} data-testid="enquiry-form" className="mt-9 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-name" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Full Name *</label>
                    <input id="enq-name" className="field-dark" placeholder="e.g. Rahul Sharma" value={form.fullName} onChange={set("fullName")} data-testid="enquiry-name-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-phone" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">WhatsApp / Phone Number *</label>
                    <input id="enq-phone" className="field-dark" placeholder="e.g. 98765 43210" inputMode="tel" value={form.phone} onChange={set("phone")} data-testid="enquiry-phone-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-service" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Service Required</label>
                    <select id="enq-service" className="field-dark appearance-none" value={form.serviceType} onChange={set("serviceType")} data-testid="enquiry-service-select">
                      {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="enq-destination" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Destination / Route *</label>
                    <input id="enq-destination" className="field-dark" placeholder="e.g. Jammu to Srinagar, or 5D Manali Package" value={form.destination} onChange={set("destination")} data-testid="enquiry-destination-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-date" className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                      <CalendarDays className="h-3.5 w-3.5 text-amber-400/80" /> Tentative Travel Date
                    </label>
                    <input id="enq-date" type="date" className="field-dark [color-scheme:dark]" value={form.travelDate} onChange={set("travelDate")} data-testid="enquiry-travel-date-input" />
                  </div>
                  <div>
                    <label htmlFor="enq-pax" className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                      <Users className="h-3.5 w-3.5 text-amber-400/80" /> Number of Passengers
                    </label>
                    <input id="enq-pax" type="number" min="1" max="60" className="field-dark" value={form.passengers} onChange={set("passengers")} data-testid="enquiry-passengers-input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="enq-notes" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Special Requirements / Notes</label>
                    <textarea id="enq-notes" rows="3" className="field-dark resize-none" placeholder="Need child seat, hotel inclusions, luxury tempo traveller..." value={form.notes} onChange={set("notes")} data-testid="enquiry-notes-input" />
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[12px] leading-relaxed text-zinc-500">
                      Prefer talking? <a href={`tel:${PHONE_TEL}`} className="font-semibold text-amber-300 underline-offset-4 hover:underline">Call {PHONE_DISPLAY}</a> — 24x7.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      data-testid="enquiry-submit-btn"
                      className="group flex items-center justify-center gap-2.5 rounded-full bg-amber-500 px-8 py-4 text-sm font-bold text-black shadow-[0_0_50px_-12px_rgba(245,158,11,0.8)] transition-all duration-200 hover:scale-[1.03] hover:bg-amber-400 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      Send Enquiry on WhatsApp
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Reveal>

      <p className="mt-6 text-center text-[12px] text-zinc-500">
        Or simply <a href={waLink(generalMessage)} target="_blank" rel="noopener noreferrer" className="font-semibold text-amber-300 underline-offset-4 hover:underline">say hello on WhatsApp</a> — we reply within minutes.
      </p>
    </section>
  );
};

export default Enquire;
