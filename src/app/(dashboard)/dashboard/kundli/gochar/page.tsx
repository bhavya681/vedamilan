import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/** Compatibility URL retained for existing Gochar bookmarks and notifications. */
export default function LegacyGocharPage() {
  redirect(routes.astrologyGochar);
}
