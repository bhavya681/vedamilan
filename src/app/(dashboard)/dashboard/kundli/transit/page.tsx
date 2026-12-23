import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/** Compatibility URL retained for the former Yogas & Doshas destination. */
export default function LegacyTransitPage() {
  redirect(routes.astrologyYogas);
}
