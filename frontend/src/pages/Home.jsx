import { Hero } from "@/components/home/Hero";
import { TrustStrip, Challenges, Pillars } from "@/components/home/Intro";
import { ServicesBento, IndustriesGrid, Packages } from "@/components/home/Offer";
import { FounderSection, TeamSection, BookFeature, LatestInsights } from "@/components/home/Story";
import { Marquee } from "@/components/site/Marquee";
import { ChecklistOffer } from "@/components/site/ChecklistOffer";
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
      <TeamSection />
      <BookFeature />
      <ChecklistOffer />
      <LatestInsights />
      <FinalCTA />
    </div>
  );
}
