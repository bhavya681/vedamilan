import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-shell";
import { HoraStudio } from "@/features/astrology/components/hora-studio";

export const metadata: Metadata = { title: "Hora Kundali & Planetary Hora" };

export default function HoraPage() {
  return (
    <div className="relative min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="D2 Hora · Planetary Hora"
        title="Hora Kundali"
        description="View your D2 Hora (wealth) chart from birth details and track today's planetary hora timings based on sunrise and sunset."
      />
      <HoraStudio />
    </div>
  );
}
