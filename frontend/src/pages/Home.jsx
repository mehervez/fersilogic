import { Hero } from "@/components/home/Hero";
import { TrustStrip, Challenges, Pillars } from "@/components/home/Intro";
import { ServicesBento, IndustriesGrid, Packages } from "@/components/home/Offer";
import { FounderSection, BookFeature, LatestInsights } from "@/components/home/Story";
import { Marquee } from "@/components/site/Marquee";
import { FinalCTA } from "@/components/site/FinalCTA";

export default function Home() {
  return (
    <div data-testid="home-page">
      <Hero />
      <TrustStrip />
      <Challenges />
      <Pillars />
      <ServicesBento />
      <Marquee />
      <IndustriesGrid />
      <Packages />
      <FounderSection />
      <BookFeature />
      <LatestInsights />
      <FinalCTA />
    </div>
  );
}
