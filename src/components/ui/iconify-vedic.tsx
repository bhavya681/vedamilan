"use client";

import { Icon } from "@iconify/react";

import { cn } from "@/lib/utils/cn";

/** Curated Iconify artwork for VedaMilan's distinctive Vedic identity. */
export const VEDIC_ICON = {
  horse: "game-icons:horse-head",
  astrology: "solar:planet-2-linear",
  matrimony: "solar:heart-shine-linear",
  wisdom: "solar:book-2-linear",
  constellation: "solar:stars-line-duotone",
  varna: "material-symbols:palette-outline-rounded",
  gana: "material-symbols:diversity-3-rounded",
  nadi: "material-symbols:monitor-heart-outline-rounded",
  yoni: "material-symbols:pets-rounded",
  moonFoundation: "solar:moon-stars-linear",
} as const;

const YONI_ICON: Record<string, string> = {
  Horse: "game-icons:horse-head",
  Elephant: "mdi:elephant",
  Sheep: "mdi:sheep",
  Serpent: "mdi:snake",
  Dog: "mdi:dog",
  Cat: "mdi:cat",
  Goat: "mdi:goat",
  Rat: "mdi:rat",
  Cow: "mdi:cow",
  Buffalo: "mdi:buffalo",
  Tiger: "mdi:tiger",
  Deer: "mdi:deer",
  Monkey: "mdi:monkey",
  Mongoose: "game-icons:mongoose",
  Lion: "mdi:lion",
};

const VARNA_ICON: Record<string, string> = {
  Brahmin: "material-symbols:menu-book-outline-rounded",
  Kshatriya: "material-symbols:shield-outline-rounded",
  Vaishya: "material-symbols:storefront-outline-rounded",
  Shudra: "material-symbols:handyman-outline-rounded",
};

const GANA_ICON: Record<string, string> = {
  Deva: "material-symbols:auto-awesome-rounded",
  Manushya: "material-symbols:person-outline-rounded",
  // A shield keeps this neutral and communicates intensity/protection rather
  // than turning a traditional label into a frightening decorative symbol.
  Rakshasa: "material-symbols:shield-outline-rounded",
};

type VedicIconName = keyof typeof VEDIC_ICON;

export function VedicSymbol({
  icon,
  className,
  width = "1em",
  height = "1em",
}: {
  icon: string;
  className?: string;
  width?: string | number;
  height?: string | number;
}) {
  return (
    <Icon
      icon={icon}
      width={width}
      height={height}
      className={cn("shrink-0", className)}
      aria-hidden
    />
  );
}

export function yoniIconName(animal: string) {
  return YONI_ICON[animal] ?? "material-symbols:pets-rounded";
}

export function varnaIconName(varna: string) {
  return VARNA_ICON[varna] ?? VEDIC_ICON.varna;
}

export function ganaIconName(gana: string) {
  return GANA_ICON[gana] ?? VEDIC_ICON.gana;
}

export function YoniIcon({
  animal,
  className,
  width = "1em",
  height = "1em",
}: {
  animal: string;
  className?: string;
  width?: string | number;
  height?: string | number;
}) {
  return (
    <VedicSymbol
      icon={yoniIconName(animal)}
      width={width}
      height={height}
      className={className}
    />
  );
}

export function VedicIcon({
  name,
  className,
  width = "1em",
  height = "1em",
}: {
  name: VedicIconName;
  className?: string;
  width?: string | number;
  height?: string | number;
}) {
  return (
    <Icon
      icon={VEDIC_ICON[name]}
      width={width}
      height={height}
      className={cn("shrink-0", className)}
      aria-hidden
    />
  );
}

