import dynamic from "next/dynamic";

import { HomeGuideChat } from "@/features/ai/components/home-guide-chat";
import { ThreeExperiences } from "@/features/landing/components/experiences-section";
import { TrustStrip } from "@/features/landing/components/editorial-sections";
import { LandingHero } from "@/features/landing/components/hero-section";

const AstrologyExplained = dynamic(() =>
  import("@/features/landing/components/product-narrative").then((m) => m.AstrologyExplained),
);
const VedicKnowledge = dynamic(() =>
  import("@/features/landing/components/product-narrative").then((m) => m.VedicKnowledge),
);
const AiGuidance = dynamic(() =>
  import("@/features/landing/components/product-narrative").then((m) => m.AiGuidance),
);
const CompatibilityVisual = dynamic(() =>
  import("@/features/landing/components/editorial-sections").then((m) => m.CompatibilityVisual),
);
const SafetyTrust = dynamic(() =>
  import("@/features/landing/components/product-narrative").then((m) => m.SafetyTrust),
);
const International = dynamic(() =>
  import("@/features/landing/components/product-narrative").then((m) => m.International),
);
const PricingSection = dynamic(() =>
  import("@/features/payments/components/pricing-section").then((m) => m.PricingSection),
);
const FaqSection = dynamic(() =>
  import("@/features/matchmaking/components/faq-section").then((m) => m.FaqSection),
);
const LandingFinalCta = dynamic(() =>
  import("@/features/landing/components/close-sections").then((m) => m.LandingFinalCta),
);

export default function HomePage() {
  return (
    <>
      <main id="main-content">
        <LandingHero />
        <TrustStrip />
        <ThreeExperiences />
        <AstrologyExplained />
        <VedicKnowledge />
        <AiGuidance />
        {/* Keep Matrimony discoverable with one focused showcase rather than repeating
            relationship sections throughout the public landing page. */}
        <CompatibilityVisual />
        <SafetyTrust />
        <International />
        <PricingSection />
        <FaqSection />
        <LandingFinalCta />
      </main>
      <HomeGuideChat />
    </>
  );
}
