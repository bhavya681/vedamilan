import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-shell";
import { PrashnaStudio } from "@/features/astrology/components/prashna-studio";

export const metadata: Metadata = { title: "Prashna Kundali" };

export default function PrashnaPage() {
  return (
    <div className="relative min-w-0 space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Horary Astrology"
        title="Prashna Kundali"
        description="Ask a specific question, generate a chart for that moment and place, and receive a structured traditional reading with optional AI Guru interpretation."
      />
      <PrashnaStudio />
    </div>
  );
}
