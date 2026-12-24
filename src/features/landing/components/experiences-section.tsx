"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { FadeIn } from "@/components/animations/motion";
import { useSafeReducedMotion as useReducedMotion } from "@/hooks/use-safe-reduced-motion";
import { LandingSection } from "@/components/layout/landing-section";
import { editorial } from "@/features/landing/lib/images";
import { landingCta } from "@/features/landing/lib/nav";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

const ease = [0.22, 1, 0.36, 1] as const;

const EXPERIENCES = [
  {
    n: "01",
    kicker: "Astrology & birth charts",
    title: "Understand Your Vedic Blueprint.",
    description:
      "Explore your Kundli, planetary positions, Nakshatras, Dashas, Yogas and personalized Vedic insights.",
    href: routes.kundli,
    cta: landingCta.kundli.label,
    visual: "kundli",
  },
  {
    n: "02",
    kicker: "Wisdom & AI Guru",
    title: "Learn deeply. Reflect clearly.",
    description:
      "Ask questions, explore Vedic knowledge and understand traditional wisdom through your AI-powered guidance experience.",
    href: landingCta.guru.href,
    cta: landingCta.guru.label,
    visual: "guru",
  },
  {
    n: "03",
    kicker: "Matrimony & compatibility",
    title: "Discover Meaningful Compatibility.",
    description:
      "Explore Vedic compatibility, relationship alignment, Guna Milan and meaningful connections.",
    href: landingCta.compatibility.href,
    cta: landingCta.compatibility.label,
    visual: "compatibility",
  },
] as const;

const EXPERIENCE_IMAGES = {
  kundli: editorial.vedic.sky,
  guru: editorial.vedic.horizon,
  compatibility: editorial.conversation,
} as const;

type VisualKind = (typeof EXPERIENCES)[number]["visual"];

export function ThreeExperiences() {
  return (
    <LandingSection id="experiences" className="scroll-mt-24" tone="muted">
      <FadeIn>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-secondary text-[11px] font-semibold tracking-[0.2em] uppercase">One platform</p>
          <span className="text-muted-foreground border-border/70 rounded-full border px-2.5 py-1 text-[9px] font-semibold tracking-[0.16em] uppercase">03 connected modes</span>
        </div>
        <h2 className="font-display mt-4 max-w-2xl text-[2rem] leading-[1.04] tracking-tight text-balance sm:text-4xl lg:text-5xl">One Vedic universe. Three ways to explore it.</h2>
        <p className="text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed sm:text-base">Begin with your chart, ask with wisdom, or explore compatibility. Every mode shares the same Vedic context.</p>
      </FadeIn>

      <div className="relative mt-9 grid items-end gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-12 lg:gap-5">
        <span className="bg-gold/50 pointer-events-none absolute top-1/2 right-[16%] left-[16%] hidden h-px sm:block" aria-hidden />
        {EXPERIENCES.map((item, index) => (
          <ModePortal key={item.n} item={item} index={index} />
        ))}
      </div>
    </LandingSection>
  );
}

function ModePortal({ item, index }: { item: (typeof EXPERIENCES)[number]; index: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.08, ease }}
      whileHover={reduceMotion ? undefined : { y: index === 1 ? -12 : -6 }}
      className={cn("relative", index === 1 ? "sm:-translate-y-7" : "")}
    >
      <Link href={item.href} className="group relative block overflow-hidden rounded-[1.75rem] bg-[#080808] shadow-[0_20px_55px_rgba(11,16,32,0.16)] ring-1 ring-black/5">
        <div className={cn("relative", index === 1 ? "h-[23rem] sm:h-[29rem]" : "h-[20rem] sm:h-[25rem]")}>
          <Image
            src={EXPERIENCE_IMAGES[item.visual].src}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover object-center opacity-75 transition-transform duration-[1200ms] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,11,22,0.12)_0%,rgba(7,11,22,0.36)_42%,rgba(7,11,22,0.94)_100%)]" />
          <div className="absolute inset-0 opacity-60 transition-opacity duration-700 group-hover:opacity-100" style={{ background: index === 0 ? "radial-gradient(circle at 70% 20%, rgba(201,169,110,0.32), transparent 42%)" : index === 1 ? "radial-gradient(circle at 30% 25%, rgba(183,110,121,0.3), transparent 45%)" : "radial-gradient(circle at 70% 20%, rgba(107,142,139,0.32), transparent 45%)" }} />
          <div className="absolute top-5 right-5 left-5 flex items-center justify-between text-[#F4F0E7]">
            <span className="text-[10px] tracking-[0.2em] text-[#F4F0E7]/60 tabular-nums">{item.n}</span>
            <span className="h-2 w-2 rounded-full bg-[#C9A96E] shadow-[0_0_12px_rgba(201,169,110,0.8)]" aria-hidden />
          </div>
          <div className="absolute right-5 bottom-5 left-5 text-[#F4F0E7] sm:right-6 sm:bottom-6 sm:left-6">
            <p className="text-[#C9A96E] text-[10px] font-semibold tracking-[0.17em] uppercase">{item.kicker}</p>
            <h3 className="font-display mt-2 text-2xl leading-tight tracking-tight sm:text-3xl">{item.title}</h3>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#F4F0E7]/72">{item.description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.16em] uppercase">
              Enter mode
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

// Retained for the compact card variant used by earlier landing experiments.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function ExperienceCard({ item, index }: { item: (typeof EXPERIENCES)[number]; index: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      whileHover={
        reduceMotion ? undefined : { y: -5, transition: { duration: 0.45, delay: 0, ease } }
      }
      transition={{ duration: 0.55, delay: 0.06 * index, ease }}
      className="h-full"
    >
      <Link
        href={item.href}
        className="group border-border/60 bg-card/70 shadow-soft flex h-full flex-col overflow-hidden rounded-[1.35rem] border transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-[#C9A96E]/50 hover:shadow-[0_20px_50px_rgba(11,16,32,0.1)]"
      >
        <ExperienceVisual kind={item.visual} />
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-secondary text-[10px] font-semibold tracking-[0.18em] uppercase">
              {item.kicker}
            </p>
            <span className="text-muted-foreground text-[10px] tracking-[0.16em] tabular-nums">
              {item.n}
            </span>
          </div>
          <h3 className="font-display mt-3 text-xl leading-snug tracking-tight sm:text-2xl">
            {item.title}
          </h3>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{item.description}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[11px] font-medium tracking-[0.14em] uppercase">
            {item.cta}
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

function ExperienceVisual({ kind, large = false }: { kind: VisualKind; large?: boolean }) {
  const reduceMotion = useReducedMotion();
  const image = EXPERIENCE_IMAGES[kind];

  return (
    <div className={cn("relative overflow-hidden bg-[#080808]", large ? "h-56 sm:h-72 lg:h-[25rem]" : "h-36 sm:h-40")}>
      <Image
        src={image.src}
        alt=""
        fill
        sizes={large ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 1024px) 100vw, 30vw"}
        className="object-cover opacity-55 transition-transform duration-[1200ms] group-hover:scale-105"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,rgba(7,11,22,0.92)_0%,rgba(7,11,22,0.3)_56%,rgba(7,11,22,0.68)_100%)]"
        aria-hidden
      />
      <motion.div
        className="absolute inset-0 flex items-center justify-center text-[#F4F0E7]"
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -3, 0], scale: [1, 1.025, 1], opacity: [0.88, 1, 0.88] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        {kind === "kundli" ? <KundliMotif /> : null}
        {kind === "guru" ? <GuruMotif /> : null}
        {kind === "compatibility" ? <CompatibilityMotif /> : null}
      </motion.div>
      <span className="border-[#F4F0E7]/15 absolute right-4 bottom-3 rounded-full border bg-[#080808]/40 px-2 py-1 text-[9px] tracking-[0.16em] text-[#F4F0E7]/55 uppercase backdrop-blur-sm">
        Explore mode
      </span>
    </div>
  );
}

function KundliMotif() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden>
      <g transform="translate(100 55)" fill="none" stroke="#C9A96E">
        <path d="M0 -37 L37 0 L0 37 L-37 0 Z" strokeOpacity="0.7" />
        <path d="M-37 0 H37 M0 -37 V37" strokeOpacity="0.22" />
        <path d="M-51 0 H51 M0 -51 V51" strokeOpacity="0.12" />
        <circle cx="0" cy="0" r="2.4" fill="#F4F0E7" stroke="none" />
        <circle cx="-21" cy="-13" r="1.8" fill="#C9A96E" stroke="none" />
        <circle cx="23" cy="14" r="1.8" fill="#C9A96E" stroke="none" />
        <circle cx="-14" cy="25" r="1.4" fill="#F4F0E7" stroke="none" />
      </g>
    </svg>
  );
}

function GuruMotif() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden>
      <g fill="none" stroke="#C9A96E" strokeWidth="1">
        <rect x="38" y="20" width="96" height="42" rx="11" strokeOpacity="0.55" />
        <path d="M54 35h58 M54 46h37" strokeOpacity="0.4" strokeLinecap="round" />
        <rect x="66" y="55" width="94" height="38" rx="11" strokeOpacity="0.35" />
        <path d="M82 69h58 M82 80h38" strokeOpacity="0.3" strokeLinecap="round" />
      </g>
      <circle cx="161" cy="21" r="2.4" fill="#F4F0E7" opacity="0.8" />
      <circle cx="37" cy="93" r="1.6" fill="#C9A96E" opacity="0.7" />
    </svg>
  );
}

function CompatibilityMotif() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden>
      <g fill="none" stroke="#C9A96E" strokeWidth="1">
        <path d="M62 16 L96 50 L62 84 L28 50 Z" strokeOpacity="0.65" />
        <path d="M138 16 L172 50 L138 84 L104 50 Z" strokeOpacity="0.45" />
        <path d="M96 50 H104" strokeOpacity="0.8" />
        <circle cx="100" cy="50" r="14" strokeOpacity="0.8" />
      </g>
      <circle cx="100" cy="50" r="2.4" fill="#F4F0E7" />
      <circle cx="62" cy="16" r="1.8" fill="#F4F0E7" opacity="0.7" />
      <circle cx="172" cy="84" r="1.4" fill="#C9A96E" opacity="0.8" />
    </svg>
  );
}
