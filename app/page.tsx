import Hero from "./components/Hero";
import GameScrollSection from "./components/GameScrollSection";
import Features from "./components/Features";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Hero />
      <GameScrollSection />
      <Features />
      <FAQ />
      <Footer />
    </div>
  );
}
