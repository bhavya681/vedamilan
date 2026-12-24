import { routes } from "@/lib/constants/routes";

export const landingNav = [
  { title: "Astrology", href: "/#vedic" },
  { title: "Matrimony", href: "/#compatibility" },
  { title: "Wisdom", href: "/#gurus" },
  { title: "Explore", href: "/#experiences" },
] as const;

export const landingCta = {
  explore: { href: "/#experiences", label: "Explore KUNDLIV" },
  getStarted: { href: routes.register, label: "Get Started" },
  kundli: { href: routes.kundli, label: "Open your kundli" },
  guru: { href: routes.askTheSages, label: "Ask the Sages" },
  compatibility: { href: routes.compatibility, label: "Explore Compatibility" },
  login: { href: routes.login, label: "Log in" },
} as const;
