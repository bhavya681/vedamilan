import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/** Compatibility URL retained for existing Nakshatra bookmarks and notifications. */
export default function LegacyNakshatraPage() {
  redirect(routes.astrologyNakshatra);
}
