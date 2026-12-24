import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/** Legacy entry point: horoscope and period predictions now live in one workspace. */
export default function PredictionsPage() {
  redirect(`${routes.horoscope}?period=week`);
}
