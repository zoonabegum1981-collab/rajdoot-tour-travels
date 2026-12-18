import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Packages from "@/components/Packages";
import Fleet from "@/components/Fleet";
import WhyRajdoot from "@/components/WhyRajdoot";
import Enquire from "@/components/Enquire";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#07090E] font-sans text-slate-100 antialiased">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Packages />
        <Fleet />
        <WhyRajdoot />
        <Enquire />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
