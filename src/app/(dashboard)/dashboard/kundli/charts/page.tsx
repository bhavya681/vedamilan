import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/** Compatibility URL retained for existing chart bookmarks and notifications. */
export default function LegacyChartsPage() {
  redirect(routes.astrologyDivisionalCharts);
}
