import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/** Compatibility URL retained for existing bookmarks and notifications. */
export default function LegacyDashaPage() {
  redirect(routes.astrologyDasha);
}
