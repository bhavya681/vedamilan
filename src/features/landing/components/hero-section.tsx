"use client";

import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, ChevronDown, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FocusEvent, type PointerEvent } from "react";

import type { IllustrativeYogaPreview } from "@/application/horoscope/illustrative-yoga-preview";
import { BrandMark } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { VedicIcon } from "@/components/ui/iconify-vedic";
import { landingCta } from "@/features/landing/lib/nav";
import { useSafeReducedMotion as useReducedMotion } from "@/hooks/use-safe-reduced-motion";
import { cn } from "@/lib/utils/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const SIGNALS = ["Astrology & charts", "Wisdom & AI Guru", "Matrimony & compatibility"] as const;
const PREVIEW = [
  { title: "Kundli", detail: "Planets · Nakshatras · Dashas", glyph: "kundli" },
  { title: "AI Guru", detail: "Wisdom, explained", glyph: "guru" },
  { title: "Compatibility", detail: "Guna Milan · life goals", glyph: "compatibility" },
] as const;
const HERO_MODES = [
  { label: "Astrology", title: "Your chart", color: "#C9A96E" },
  { label: "Wisdom", title: "Ask deeper", color: "#B76E79" },
  { label: "Matrimony", title: "Find alignment", color: "#6B8E8B" },
] as const;
const RASHI_SPOKES = Array.from({ length: 12 }, (_, index) => index * 30);
const NAKSHATRA_STARS = Array.from({ length: 27 }, (_, index) => {
  const angle = (((index * 360) / 27 - 90) * Math.PI) / 180;
  return {
    x: Number((Math.cos(angle) * 250).toFixed(2)),
    y: Number((Math.sin(angle) * 250).toFixed(2)),
    r: index % 3 === 0 ? 1.6 : 1,
  };
});

type GlyphKind = (typeof PREVIEW)[number]["glyph"];

export function LandingHero() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const finePointer = useRef(false);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const mx = useMotionValue(50);
  const my = useMotionValue(40);
  const spotX = useSpring(mx, { stiffness: 50, damping: 22 });
  const spotY = useSpring(my, { stiffness: 50, damping: 22 });
  const spotlight = useMotionTemplate`radial-gradient(38rem 28rem at ${spotX}% ${spotY}%, rgba(201,169,110,0.16), transparent 58%)`;
  const artY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const artScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  useEffect(() => {
    finePointer.current = window.matchMedia("(pointer: fine)").matches;
  }, []);

  function onMove(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || !finePointer.current) return;
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set(((event.clientX - rect.left) / rect.width) * 100);
    my.set(((event.clientY - rect.top) / rect.height) * 100);
  }

  return (
    <section
      ref={sectionRef}
      onPointerMove={onMove}
      onPointerLeave={() => {
        mx.set(50);
        my.set(40);
      }}
      className="relative isolate min-h-[calc(100svh-var(--landing-notice,0px))] overflow-hidden"
      aria-labelledby="hero-heading"
    >
      <div className="landing-hero-surface absolute inset-0 -z-20" aria-hidden />
      <motion.div
        className="absolute inset-0 -z-10"
        style={reduceMotion ? undefined : { y: artY, scale: artScale }}
        aria-hidden
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          className="text-foreground h-full w-full opacity-[0.14]"
        >
          <g fill="none" stroke="#C9A96E">
            <circle cx="900" cy="360" r="258" strokeOpacity="0.32" strokeDasharray="2 12" />
            <circle cx="900" cy="360" r="182" strokeOpacity="0.24" />
            <path d="M900 102 L1158 360 L900 618 L642 360 Z" strokeOpacity="0.28" />
            <path d="M642 360 H1158 M900 102 V618" strokeOpacity="0.14" />
            <circle cx="900" cy="102" r="2.5" fill="#C9A96E" stroke="none" />
            <circle cx="1158" cy="360" r="2" fill="currentColor" stroke="none" opacity="0.75" />
          </g>
        </svg>
      </motion.div>
      <div className="landing-hero-wash absolute inset-0 -z-10" aria-hidden />
      <VedicSky reduceMotion={Boolean(reduceMotion)} />
      <HeroMobileHalo reduceMotion={Boolean(reduceMotion)} />
      <div
        className="from-background via-background/50 absolute inset-x-0 bottom-0 -z-10 h-[18%] bg-gradient-to-t to-transparent md:h-[26%]"
        aria-hidden
      />
      {!reduceMotion ? (
        <motion.div
          className="pointer-events-none absolute inset-0 -z-10 hidden md:block"
          style={{ background: spotlight }}
          aria-hidden
        />
      ) : null}
      <div className="landing-hero-grain -z-10 hidden md:block" aria-hidden />

      <FrameMarks />

      <div className="landing-container relative grid items-center gap-10 pt-[calc(5.75rem+var(--landing-notice,0px)+env(safe-area-inset-top,0px))] pb-20 md:gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16 lg:pb-24 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)] xl:gap-20 2xl:gap-28">
        <div className="max-w-2xl">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="text-muted-foreground flex items-center gap-3 text-[10px] font-semibold tracking-[0.2em] uppercase sm:text-[11px] sm:tracking-[0.26em]"
          >
            <VedicIcon name="constellation" className="h-4 w-4 text-gold/80" />
            <span className="bg-gold inline-block h-px w-8" aria-hidden />
            Astrology <span className="text-gold/70">·</span> Wisdom <span className="text-gold/70">·</span> Matrimony
          </motion.p>

          <h1
            id="hero-heading"
            className="font-display text-foreground mt-4 text-[2.15rem] leading-[1.05] tracking-tight text-balance sm:mt-5 sm:text-4xl md:text-5xl lg:text-[4.15rem] lg:leading-[0.98]"
          >
            <motion.span
              className="block"
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.06 }}
            >
              Your Vedic universe.
            </motion.span>
            <motion.span
              className="mt-1 block"
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.14 }}
            >
              One{" "}
              <em className="relative inline-block italic">
                intelligent experience
                <span className="bg-gold/80 absolute inset-x-0 -bottom-1 h-px" aria-hidden />
              </em>
              .
            </motion.span>
          </h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.24 }}
            className="text-muted-foreground mt-6 max-w-xl text-sm leading-relaxed sm:text-base lg:text-[1.05rem]"
          >
            Discover the intelligence of your chart, explore ancient wisdom with AI, and make room
            for meaningful connections — all in one considered Vedic experience.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease, delay: 0.34 }}
            className="mt-6 flex w-full max-w-lg flex-col gap-3 sm:mt-8 sm:flex-row"
          >
            <Button
              asChild
              size="lg"
              className="bg-primary text-primary-foreground shadow-elevated hover:bg-primary/90 h-12 w-full sm:w-auto"
            >
              <Link href={landingCta.explore.href}>
                {landingCta.explore.label}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-border bg-background/10 text-foreground hover:bg-foreground/10 h-12 w-full backdrop-blur-sm sm:w-auto"
            >
              <Link href={landingCta.getStarted.href}>{landingCta.getStarted.label}</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease, delay: 0.42 }}
            className="border-border/60 bg-background/45 mt-6 flex w-full max-w-xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border px-3.5 py-3 text-[10px] tracking-[0.14em] uppercase backdrop-blur-sm sm:gap-x-5 sm:px-4"
          >
            {[
              ["Engine calculated", "#C9A96E"],
              ["AI explained", "#B76E79"],
              ["Private by design", "#6B8E8B"],
            ].map(([label, color]) => (
              <span key={label} className="text-muted-foreground inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} aria-hidden />
                {label}
              </span>
            ))}
          </motion.div>

          <motion.ul
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease, delay: 0.48 }}
            className="text-muted-foreground mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[11px] tracking-[0.14em] uppercase"
          >
            {SIGNALS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="bg-gold/80 h-1 w-1 rounded-full" aria-hidden />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>

        <HeroOrbitVisual reduceMotion={Boolean(reduceMotion)} />
      </div>

      <motion.a
        href="#experiences"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="group absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2.5 sm:bottom-5 sm:flex"
        aria-label="Scroll to explore"
      >
        <span className="border-border bg-card/60 text-muted-foreground group-hover:text-foreground group-hover:border-gold/50 shadow-soft rounded-full border px-3 py-1.5 text-[9px] font-semibold tracking-[0.22em] uppercase backdrop-blur-md transition-colors sm:text-[10px]">
          Explore
        </span>
        <span className="relative h-12 w-6" aria-hidden>
          <span className="from-gold/0 via-foreground/25 to-gold/0 absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b" />
          <span className="absolute top-0 left-1/2 -translate-x-1/2">
            <motion.span
              className="bg-gold block h-3 w-1.5 rounded-full shadow-[0_0_12px_rgba(201,169,110,0.65)]"
              animate={reduceMotion ? undefined : { y: [0, 28, 0], opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
          <span className="text-gold absolute -bottom-1.5 left-1/2 -translate-x-1/2">
            <motion.span
              className="block"
              animate={reduceMotion ? undefined : { y: [0, 3, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="h-4 w-4" />
            </motion.span>
          </span>
        </span>
      </motion.a>
    </section>
  );
}

function VedicSky({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div
      className="landing-vedic-sky pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden md:block"
      aria-hidden
    >
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="text-foreground h-full w-full"
      >
        <defs>
          <radialGradient id="vedic-guru-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.95" />
            <stop offset="42%" stopColor="#C9A96E" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vedic-shukra-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE7E1" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#B76E79" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#B76E79" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vedic-node-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0B1020" stopOpacity="0.72" />
            <stop offset="70%" stopColor="#0B1020" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0B1020" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="vedic-ecliptic" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C9A96E" stopOpacity="0" />
            <stop offset="50%" stopColor="#C9A96E" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g transform="translate(880 370)">
          <ellipse
            rx="340"
            ry="126"
            transform="rotate(-24)"
            fill="none"
            stroke="url(#vedic-ecliptic)"
            strokeWidth="0.9"
            strokeDasharray="3 10"
          />
          <ellipse
            rx="268"
            ry="92"
            transform="rotate(16)"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.07"
            strokeWidth="0.7"
          />
          <circle
            r="250"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.05"
            strokeWidth="0.6"
          />
          <circle r="176" fill="none" stroke="#C9A96E" strokeOpacity="0.06" strokeWidth="0.6" />
          {RASHI_SPOKES.map((degree) => (
            <line
              key={degree}
              x1="0"
              y1="-176"
              x2="0"
              y2="-250"
              transform={`rotate(${degree})`}
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="0.5"
            />
          ))}
          {NAKSHATRA_STARS.map((star, index) => (
            <circle
              key={index}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill="#F4F0E7"
              opacity={index % 3 === 0 ? 0.55 : 0.32}
            />
          ))}
          <path
            d="M -212 0 L 0 -176 L 228 62 Z"
            fill="none"
            stroke="#C9A96E"
            strokeOpacity="0.1"
            strokeWidth="0.6"
          />
          <circle r="3" fill="#C9A96E" opacity="0.55" />

          <g className={cn(!reduceMotion && "landing-vedic-node-orbit")}>
            <line
              x1="-212"
              y1="0"
              x2="212"
              y2="0"
              stroke="#C9A96E"
              strokeOpacity="0.22"
              strokeWidth="0.7"
              strokeDasharray="4 9"
            />
            <g transform="translate(212 0)">
              <circle r="22" fill="url(#vedic-node-shadow)" opacity="0.7" />
              <circle r="7" fill="#0B1020" stroke="#C9A96E" strokeOpacity="0.8" strokeWidth="0.9" />
              <circle r="2" fill="#F4F0E7" opacity="0.85" />
            </g>
            <g transform="translate(-212 0)">
              <circle r="20" fill="url(#vedic-guru-glow)" opacity="0.35" />
              <circle r="6" fill="#F4F0E7" stroke="#C9A96E" strokeOpacity="0.7" strokeWidth="0.8" />
            </g>
          </g>

          <g className={cn(!reduceMotion && "landing-vedic-orbit")}>
            <ellipse
              rx="176"
              ry="176"
              fill="none"
              stroke="#C9A96E"
              strokeOpacity="0.09"
              strokeWidth="0.6"
              strokeDasharray="2 12"
            />
            <g transform="translate(0 -176)">
              <circle
                r="40"
                fill="url(#vedic-guru-glow)"
                className={cn(!reduceMotion && "landing-vedic-breathe")}
              />
              <circle r="11" fill="#C9A96E" opacity="0.9" />
              <circle r="4" fill="#FFF7E4" opacity="0.9" />
              <ellipse cx="9" cy="11" rx="20" ry="7" fill="#0B1020" opacity="0.16" />
            </g>
          </g>

          <g className={cn(!reduceMotion && "landing-vedic-orbit-rev")}>
            <ellipse
              rx="248"
              ry="112"
              transform="rotate(34)"
              fill="none"
              stroke="#B76E79"
              strokeOpacity="0.11"
              strokeWidth="0.6"
            />
            <g transform="translate(228 62)" className={cn(!reduceMotion && "landing-vedic-float")}>
              <circle r="32" fill="url(#vedic-shukra-glow)" />
              <circle r="8" fill="#B76E79" opacity="0.85" />
              <circle r="3" fill="#FFF7E4" opacity="0.85" />
              <ellipse cx="7" cy="9" rx="16" ry="6" fill="#0B1020" opacity="0.14" />
            </g>
          </g>
        </g>

        <text
          x="1160"
          y="744"
          textAnchor="end"
          fontSize="8"
          letterSpacing="3"
          fill="currentColor"
          opacity="0.28"
        >
          RAHU · KETU · GURU · SHUKRA
        </text>
      </svg>
    </div>
  );
}

function HeroMobileHalo({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="pointer-events-none absolute top-[17%] right-[-7rem] h-[19rem] w-[19rem] opacity-60 md:hidden" aria-hidden>
      <span className="absolute inset-0 rounded-full border border-gold/20" />
      <span className="absolute inset-[18%] rounded-full border border-gold/15" />
      <span className="absolute inset-[36%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--gold)_22%,transparent),transparent_68%)] blur-xl" />
      <span
        className={cn(
          "bg-gold absolute top-1/2 -left-1 h-2 w-2 rounded-full shadow-[0_0_18px_color-mix(in_srgb,var(--gold)_70%,transparent)]",
          !reduceMotion && "animate-[spin_26s_linear_infinite] motion-reduce:animate-none",
        )}
        style={{ transformOrigin: "9.5rem 0" }}
      />
    </div>
  );
}

function HeroOrbitVisual({ reduceMotion }: { reduceMotion: boolean }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % HERO_MODES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const current = HERO_MODES[active] ?? HERO_MODES[0];

  return (
    <motion.aside
      initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease, delay: 0.2 }}
      className="relative mx-auto w-full max-w-[25rem] lg:justify-self-end xl:max-w-[31rem]"
      aria-label="The three KUNDLIV experiences"
    >
      <div className="landing-hero-glow bg-gold/16 pointer-events-none absolute top-1/2 left-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" aria-hidden />

      <div className="relative mx-auto aspect-square w-full max-w-[25rem] sm:max-w-[28rem]">
        <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle,rgba(255,252,240,0.95)_0%,rgba(244,232,202,0.62)_42%,transparent_73%)] opacity-90 dark:bg-[radial-gradient(circle,#171324_0%,#0b1020_48%,transparent_73%)] dark:opacity-80" aria-hidden />
        <div className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_50%_48%,rgba(255,242,201,0.45),rgba(201,169,110,0.16)_25%,rgba(111,96,155,0.12)_48%,transparent_72%)] blur-2xl dark:bg-[radial-gradient(circle_at_50%_48%,rgba(255,242,201,0.3),rgba(201,169,110,0.12)_25%,rgba(87,68,125,0.12)_48%,transparent_72%)]" aria-hidden />
        <motion.div
          className="pointer-events-none absolute inset-[5%] rounded-full bg-[conic-gradient(from_210deg,transparent,rgba(201,169,110,0.12),transparent,rgba(183,110,121,0.1),transparent)] blur-xl"
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
          aria-hidden
        />
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <span className="bg-ivory/80 absolute top-[18%] left-[24%] h-1 w-1 rounded-full shadow-[0_0_10px_rgba(244,240,231,0.75)]" />
          <span className="bg-gold/80 absolute top-[30%] right-[19%] h-1.5 w-1.5 rounded-full shadow-[0_0_12px_rgba(201,169,110,0.8)]" />
          <span className="bg-ivory/60 absolute bottom-[28%] left-[15%] h-1 w-1 rounded-full" />
          <span className="bg-rose/70 absolute right-[23%] bottom-[19%] h-1 w-1 rounded-full shadow-[0_0_10px_rgba(183,110,121,0.7)]" />
          <span className="bg-ivory/55 absolute top-[48%] right-[8%] h-0.5 w-0.5 rounded-full" />
        </div>
        <motion.div
          className="absolute inset-[6%] rounded-full border border-gold/20"
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
          aria-hidden
        />
        <motion.div
          className="absolute inset-[17%] rounded-full border border-foreground/10"
          animate={reduceMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 58, repeat: Infinity, ease: "linear" }}
          aria-hidden
        />
        <svg viewBox="0 0 360 360" className="text-foreground absolute inset-[4%] h-[92%] w-[92%]" aria-hidden>
          <defs>
            <radialGradient id="landing-planet-sun" cx="32%" cy="28%">
              <stop offset="0%" stopColor="#FFFBE7" />
              <stop offset="28%" stopColor="#FFD86B" />
              <stop offset="68%" stopColor="#F29A3F" />
              <stop offset="100%" stopColor="#A84F2B" />
            </radialGradient>
            <radialGradient id="landing-planet-jupiter" cx="30%" cy="25%">
              <stop offset="0%" stopColor="#FFF4D3" />
              <stop offset="35%" stopColor="#D9B67A" />
              <stop offset="72%" stopColor="#A87552" />
              <stop offset="100%" stopColor="#65443D" />
            </radialGradient>
            <radialGradient id="landing-planet-saturn" cx="30%" cy="25%">
              <stop offset="0%" stopColor="#FFF7D8" />
              <stop offset="42%" stopColor="#D7B77B" />
              <stop offset="80%" stopColor="#987052" />
              <stop offset="100%" stopColor="#5C4650" />
            </radialGradient>
            <radialGradient id="landing-planet-moon" cx="32%" cy="28%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E3DCCF" />
              <stop offset="100%" stopColor="#978D83" />
            </radialGradient>
            <radialGradient id="landing-planet-mars" cx="30%" cy="25%">
              <stop offset="0%" stopColor="#FFD1B5" />
              <stop offset="38%" stopColor="#C76B4C" />
              <stop offset="78%" stopColor="#8F4038" />
              <stop offset="100%" stopColor="#4D2C38" />
            </radialGradient>
            <radialGradient id="landing-planet-venus" cx="30%" cy="25%">
              <stop offset="0%" stopColor="#FFFDE8" />
              <stop offset="44%" stopColor="#E8C98D" />
              <stop offset="80%" stopColor="#BD8C62" />
              <stop offset="100%" stopColor="#72504B" />
            </radialGradient>
            <radialGradient id="landing-planet-mercury" cx="30%" cy="25%">
              <stop offset="0%" stopColor="#F0E8DF" />
              <stop offset="45%" stopColor="#A89E9A" />
              <stop offset="80%" stopColor="#625E66" />
              <stop offset="100%" stopColor="#373A47" />
            </radialGradient>
            <filter id="landing-planet-glow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle cx="180" cy="180" r="146" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2 10" />
          <circle cx="180" cy="180" r="112" fill="none" stroke="#C9A96E" strokeOpacity="0.22" />
          <circle cx="180" cy="180" r="78" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="1 7" />
          <motion.g
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 52, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "180px 180px" }}
          >
            <circle cx="180" cy="34" r="13" fill="url(#landing-planet-sun)" stroke="#FFF4D6" strokeOpacity="0.8" filter="url(#landing-planet-glow)" />
            <g transform="translate(326 180)">
              <circle r="11" fill="url(#landing-planet-jupiter)" stroke="#FFF4D6" strokeOpacity="0.7" filter="url(#landing-planet-glow)" />
              <path d="M-9 -3 C-3 -6 3 -5 9 -2 M-10 2 C-3 0 3 1 9 3 M-6 7 C-1 5 3 5 7 6" fill="none" stroke="#8E5B2B" strokeOpacity="0.55" strokeWidth="1.3" />
            </g>
            <g transform="translate(180 326)">
              <ellipse rx="15" ry="4.5" fill="none" stroke="#C9A96E" strokeOpacity="0.65" strokeWidth="1.2" transform="rotate(-16)" />
              <circle r="9" fill="url(#landing-planet-saturn)" stroke="#FFF4D6" strokeOpacity="0.7" filter="url(#landing-planet-glow)" />
            </g>
          </motion.g>
          <motion.g
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "180px 180px" }}
          >
            <g transform="translate(180 102)">
              <circle r="5" fill="url(#landing-planet-moon)" filter="url(#landing-planet-glow)" />
              <circle cx="-1.5" cy="-1" r="1" fill="#978D83" opacity="0.6" />
              <circle cx="1.8" cy="1.5" r="0.8" fill="#978D83" opacity="0.5" />
            </g>
            <g transform="translate(258 258)">
              <circle r="6" fill="url(#landing-planet-mars)" filter="url(#landing-planet-glow)" />
              <path d="M-4 -2 C-1 -4 2 -3 4 -1 M-3 2 C0 1 2 2 4 3" fill="none" stroke="#7A3F59" strokeOpacity="0.55" strokeWidth="1" />
            </g>
            <g transform="translate(102 102)">
              <circle r="4.5" fill="url(#landing-planet-mercury)" filter="url(#landing-planet-glow)" />
              <path d="M-3 1 C-1 0 1 0 3 -1" fill="none" stroke="#4A4650" strokeOpacity="0.6" strokeWidth="0.8" />
            </g>
            <g transform="translate(102 258)">
              <circle r="6" fill="url(#landing-planet-venus)" filter="url(#landing-planet-glow)" />
              <path d="M-4 -1 C-1 -2 2 -2 4 -1 M-3 2 C0 1 2 1 4 2" fill="none" stroke="#A67B59" strokeOpacity="0.45" strokeWidth="0.8" />
            </g>
          </motion.g>
          <circle className="hidden" cx="180" cy="180" r="46" fill="#C9A96E" opacity="0.16" filter="url(#landing-planet-glow)" />
          <motion.g className="hidden"
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "180px 180px" }}
          >
            <path d="M180 132 V120 M180 228 V240 M132 180 H120 M228 180 H240 M146 146 L137 137 M214 214 L223 223 M214 146 L223 137 M146 214 L137 223" fill="none" stroke="#F0C976" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
          </motion.g>
          <circle className="hidden" cx="180" cy="180" r="30" fill="url(#landing-planet-sun)" stroke="#FFF4D6" strokeOpacity="0.7" strokeWidth="1" filter="url(#landing-planet-glow)" />
          <circle className="hidden" cx="171" cy="171" r="5" fill="#FFF8DD" opacity="0.7" />
          <ellipse cx="180" cy="180" rx="74" ry="28" fill="none" stroke="#C9A96E" strokeOpacity="0.16" transform="rotate(-26 180 180)" />
          <ellipse cx="180" cy="180" rx="74" ry="28" fill="none" stroke="#B76E79" strokeOpacity="0.1" transform="rotate(26 180 180)" />
        </svg>

        <div className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
          <motion.span
            className="absolute -inset-5 rounded-full bg-[#FFF4D6]/25 blur-md"
            animate={reduceMotion ? undefined : { scale: [0.88, 1.12, 0.88], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden
          />
          <BrandMark size={48} className="relative z-10 h-12 w-12 drop-shadow-[0_0_12px_rgba(255,244,214,0.8)]" />
          <span className="sr-only">KUNDLIV</span>
        </div>

        <div className="hidden border-border/70 bg-background/85 absolute top-[8%] left-[4%] rounded-full border px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-md sm:left-0">
          <span className="text-muted-foreground text-[9px] tracking-[0.14em] uppercase">Engine calculated</span>
        </div>
        <div className="hidden border-border/70 bg-background/85 absolute right-[3%] bottom-[12%] rounded-full border px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-md sm:right-0">
          <span className="text-muted-foreground text-[9px] tracking-[0.14em] uppercase">AI explained</span>
        </div>
        <div className="hidden border-gold/25 bg-background/85 absolute top-[27%] right-0 rounded-xl border px-2.5 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-md sm:-right-2">
          <span className="flex items-center gap-1.5 text-[9px] font-semibold tracking-[0.12em] text-gold uppercase">
            <span className="relative flex h-2.5 w-4 items-center" aria-hidden>
              <span className="bg-gold absolute left-0 h-2 w-2 rounded-full" />
              <span className="border-rose absolute right-0 h-2 w-2 rounded-full border bg-[#141414]" />
            </span>
            Guru + Rahu
          </span>
          <span className="text-muted-foreground mt-1 block text-[8px] tracking-[0.12em] uppercase">AI Guru</span>
        </div>
      </div>

      <div className="hidden border-border/60 bg-background/55 mt-1 grid grid-cols-3 gap-1 rounded-2xl border p-1.5 backdrop-blur-md sm:mt-3 sm:p-2">
        {HERO_MODES.map((mode, index) => (
          <button
            key={mode.label}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            className={cn(
              "group min-w-0 rounded-xl px-2 py-2.5 text-left transition-colors sm:px-3 sm:py-3",
              active === index ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.04]",
            )}
          >
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: mode.color }} aria-hidden />
              <span className="text-muted-foreground truncate text-[9px] tracking-[0.12em] uppercase">{mode.label}</span>
            </span>
            <span className={cn("mt-1 block truncate text-xs font-medium sm:text-sm", active === index ? "text-foreground" : "text-muted-foreground")}>{mode.title}</span>
          </button>
        ))}
      </div>

      <p className="hidden text-muted-foreground mt-3 text-center text-[10px] tracking-[0.14em] uppercase">
        {current.label} mode · designed around your context
      </p>
    </motion.aside>
  );
}

// Kept as a compatibility reference for older landing experiments; the hero now uses HeroOrbitVisual.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function PlatformPreview({
  reduceMotion,
  yogaPreview,
}: {
  reduceMotion: boolean;
  yogaPreview: IllustrativeYogaPreview;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const rx = useSpring(0, { stiffness: 140, damping: 18 });
  const ry = useSpring(0, { stiffness: 140, damping: 18 });
  const [activePreview, setActivePreview] = useState(0);
  const [cycleNonce, setCycleNonce] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const paused = !reduceMotion && (manuallyPaused || hovered || focused);

  useEffect(() => {
    if (reduceMotion || paused) return;
    const timer = window.setInterval(
      () => setActivePreview((value) => (value + 1) % PREVIEW.length),
      4800,
    );
    return () => window.clearInterval(timer);
  }, [reduceMotion, paused, cycleNonce]);

  function selectPreview(index: number) {
    setActivePreview(index);
    setCycleNonce((value) => value + 1);
  }

  function togglePause() {
    const next = !manuallyPaused;
    setManuallyPaused(next);
    if (!next) setCycleNonce((value) => value + 1);
  }

  function onBlur(event: FocusEvent<HTMLElement>) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setFocused(false);
    if (!manuallyPaused && !hovered) setCycleNonce((value) => value + 1);
  }

  function onFocus(event: FocusEvent<HTMLElement>) {
    if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
      setFocused(true);
    }
  }

  function onPointerEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse") setHovered(true);
  }

  function onPointerLeave(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse") {
      setHovered(false);
      if (!manuallyPaused && !focused) setCycleNonce((value) => value + 1);
    }
    rx.set(0);
    ry.set(0);
  }

  function onMove(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    ry.set(((event.clientX - rect.left) / rect.width - 0.5) * 10);
    rx.set((0.5 - (event.clientY - rect.top) / rect.height) * 8);
  }

  return (
    <motion.aside
      ref={cardRef}
      onPointerMove={onMove}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocusCapture={onFocus}
      onBlurCapture={onBlur}
      initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, ease, delay: 0.22 }}
      style={{
        rotateX: reduceMotion ? 0 : rx,
        rotateY: reduceMotion ? 0 : ry,
        transformPerspective: 1100,
        transformStyle: "preserve-3d",
      }}
      className="relative mx-auto w-full max-w-[20rem] sm:max-w-[24rem] lg:mx-0 lg:justify-self-end xl:max-w-[28rem] 2xl:max-w-[32rem]"
      aria-label="Illustrative KUNDLIV platform preview"
    >
      <div
        className="landing-hero-glow bg-gold/18 pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        aria-hidden
      />

      <svg
        viewBox="0 0 360 360"
        className="landing-hero-ring text-foreground pointer-events-none absolute -top-6 -right-8 hidden h-[22rem] w-[22rem] opacity-50 sm:block"
        aria-hidden
      >
        <circle
          cx="180"
          cy="180"
          r="148"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="0.6"
          strokeDasharray="3 10"
        />
        <circle
          cx="180"
          cy="180"
          r="118"
          fill="none"
          stroke="#C9A96E"
          strokeOpacity="0.35"
          strokeWidth="0.7"
        />
        <circle cx="180" cy="32" r="2.2" fill="#C9A96E" />
        <circle cx="318" cy="180" r="1.6" fill="currentColor" fillOpacity="0.7" />
      </svg>

      <div className="border-border bg-card/80 shadow-elevated mt-5 rounded-2xl border p-4 backdrop-blur-xl sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-muted-foreground flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase">
            Platform preview
            <span
              aria-hidden
              className={cn(
                "bg-gold h-1.5 w-1.5 rounded-full opacity-60",
                !reduceMotion && "animate-pulse motion-reduce:animate-none",
              )}
            />
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            <p className="text-foreground/70 border-border rounded-full border px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase">
              Illustrative
            </p>
            {!reduceMotion ? (
              <button
                type="button"
                onClick={togglePause}
                aria-label={manuallyPaused ? "Resume preview" : "Pause preview"}
                aria-pressed={manuallyPaused}
                className="border-border text-muted-foreground hover:text-foreground focus-visible:ring-gold/60 flex h-6 w-6 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-1"
              >
                {manuallyPaused ? (
                  <Play className="h-3 w-3" aria-hidden />
                ) : (
                  <Pause className="h-3 w-3" aria-hidden />
                )}
              </button>
            ) : null}
          </div>
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {PREVIEW.map((item, i) => (
            <span
              key={item.title}
              className="bg-border/70 h-0.5 flex-1 overflow-hidden rounded-full"
            >
              {i < activePreview ? (
                <span className="bg-gold/70 block h-full w-full rounded-full" />
              ) : i === activePreview ? (
                <span
                  key={`${activePreview}-${cycleNonce}`}
                  className={cn(
                    "bg-gold block h-full w-full origin-left rounded-full",
                    !reduceMotion && "landing-preview-fill",
                    paused && "[animation-play-state:paused]",
                    reduceMotion && "w-full",
                  )}
                />
              ) : null}
            </span>
          ))}
        </div>
        <ul className="mt-3 space-y-1">
          {PREVIEW.map((item, i) => (
            <li
              key={item.title}
              className={cn(
                "-mx-2 rounded-xl transition-colors duration-500",
                !reduceMotion && activePreview === i && "bg-gold/[0.06]",
              )}
            >
              <button
                type="button"
                aria-pressed={activePreview === i}
                onClick={() => selectPreview(i)}
                className="focus-visible:ring-gold/60 flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left outline-none focus-visible:ring-1"
              >
                <span
                  className={cn(
                    "border-border bg-foreground/5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-500",
                    !reduceMotion &&
                      activePreview === i &&
                      "border-gold/40 bg-gold/10 scale-105 shadow-[0_0_18px_rgba(201,169,110,0.14)]",
                  )}
                >
                  <PreviewGlyph kind={item.glyph} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-foreground block text-sm">{item.title}</span>
                  <span className="text-muted-foreground block text-[11px]">{item.detail}</span>
                </span>
                <span
                  className={cn(
                    "text-muted-foreground text-[10px] tracking-[0.16em] tabular-nums transition-colors duration-500",
                    !reduceMotion && activePreview === i && "text-gold",
                  )}
                >
                  0{i + 1}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <LiveYogaReadout
          yogaPreview={yogaPreview}
          activeIndex={activePreview}
          reduceMotion={reduceMotion}
        />
        <p className="border-border text-muted-foreground mt-4 border-t pt-4 text-[10px] tracking-[0.12em] uppercase">
          Engine-calculated charts · AI-guided explanations
        </p>
      </div>
    </motion.aside>
  );
}

function LiveYogaReadout({
  yogaPreview,
  activeIndex,
  reduceMotion,
}: {
  yogaPreview: IllustrativeYogaPreview;
  activeIndex: number;
  reduceMotion: boolean;
}) {
  const yogas = useMemo(() => yogaPreview.yogas.slice(0, 3), [yogaPreview.yogas]);
  const [typed, setTyped] = useState("");
  const safeIndex = yogas.length ? activeIndex % yogas.length : 0;
  const current = yogas[safeIndex];
  const complete = current ? typed.length === current.relationship.length : false;
  const ratio = current ? Math.min(1, typed.length / Math.max(1, current.relationship.length)) : 0;
  const progress = current ? Math.round(current.strength * ratio) : 0;
  const typing = Boolean(current) && !complete && !reduceMotion;

  useEffect(() => {
    if (!current) {
      setTyped("");
      return;
    }
    if (reduceMotion) {
      setTyped(current.relationship);
      return;
    }
    setTyped("");
    let cursor = 0;
    const typeTimer = window.setInterval(() => {
      cursor += 1;
      setTyped(current.relationship.slice(0, cursor));
      if (cursor >= current.relationship.length) window.clearInterval(typeTimer);
    }, 18);
    return () => window.clearInterval(typeTimer);
  }, [current, reduceMotion]);

  return (
    <div className="border-gold/20 bg-gold/[0.06] mt-4 rounded-xl border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-gold text-[9px] font-semibold tracking-[0.16em] uppercase">
          Yoga intelligence
        </p>
        <span className="text-muted-foreground text-[9px] tracking-[0.12em] uppercase">
          Illustrative
        </span>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {yogas.map((yoga, i) => {
          const active = i === safeIndex;
          return (
            <li
              key={yoga.code}
              className={cn(
                "-mx-1 flex items-start gap-2 rounded-lg px-1 py-1 transition-colors duration-300",
                active && "bg-gold/10",
              )}
            >
              <span
                className={cn(
                  "border-gold/50 bg-gold/15 mt-2 h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300",
                  active && !reduceMotion && "scale-125",
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="text-foreground block text-[11px] leading-tight">{yoga.name}</span>
                <span className="text-muted-foreground block truncate text-[9px]">
                  {yoga.relationship}
                </span>
              </span>
              <span
                className={cn(
                  "shrink-0 text-[9px] tabular-nums transition-colors",
                  active ? "text-gold" : "text-gold/80",
                )}
              >
                {active ? progress : yoga.strength}%
              </span>
            </li>
          );
        })}
      </ul>
      {current ? (
        <motion.div
          key={safeIndex}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease }}
          className="border-gold/10 bg-background/50 mt-2.5 rounded-lg border px-2.5 py-2"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-gold/80 text-[8px] font-semibold tracking-[0.16em] uppercase">
              Live reading
            </p>
            <span className="text-muted-foreground flex items-center gap-2 text-[9px] tabular-nums">
              <span aria-live="polite" className="tracking-[0.08em] uppercase">
                {reduceMotion || complete ? "Result ready" : "Reading…"}
              </span>
              {progress}%
            </span>
          </div>
          <p className="text-foreground/80 mt-1 min-h-[3.2rem] text-[9px] leading-relaxed break-words sm:min-h-[2.4rem]">
            <span className="sr-only">{current.relationship}</span>
            <span aria-hidden>{typed}</span>
            <span
              aria-hidden
              className={cn(
                "bg-gold ml-0.5 inline-block h-2.5 w-px translate-y-px align-middle",
                "animate-pulse motion-reduce:animate-none",
                !typing && "opacity-0",
              )}
            />
          </p>
          <div className="bg-muted/70 mt-1.5 h-1 overflow-hidden rounded-full">
            <div
              className="bg-gold h-full rounded-full transition-[width] duration-150 ease-out motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      ) : null}
      <p className="text-muted-foreground mt-2.5 text-[9px] leading-relaxed">
        {yogaPreview.yogas.length
          ? `Calculated from ${yogaPreview.reference} with the KUNDLIV ${yogaPreview.ayanamsha} engine. Reference chart only — not your birth chart or a live event.`
          : "Illustrative reference chart — no featured yoga detected in this sample."}
      </p>
    </div>
  );
}

function PreviewGlyph({ kind }: { kind: GlyphKind }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#C9A96E" aria-hidden>
      {kind === "kundli" ? (
        <>
          <path d="M12 3 L21 12 L12 21 L3 12 Z" strokeOpacity="0.85" />
          <path d="M3 12 H21 M12 3 V21" strokeOpacity="0.35" />
        </>
      ) : null}
      {kind === "guru" ? (
        <>
          <rect x="3" y="4" width="13" height="10" rx="3" strokeOpacity="0.8" />
          <path d="M6 8h7 M6 11h4" strokeOpacity="0.5" strokeLinecap="round" />
          <circle cx="19" cy="18" r="2" strokeOpacity="0.6" />
        </>
      ) : null}
      {kind === "compatibility" ? (
        <>
          <circle cx="9" cy="12" r="6" strokeOpacity="0.75" />
          <circle cx="15" cy="12" r="6" strokeOpacity="0.45" />
          <circle cx="12" cy="12" r="1.6" fill="#C9A96E" stroke="none" />
        </>
      ) : null}
    </svg>
  );
}

function FrameMarks() {
  const mark = "border-foreground/25 pointer-events-none absolute h-5 w-5";
  return (
    <div className="hidden lg:block" aria-hidden>
      <span className={cn(mark, "top-[5.5rem] left-8 border-t border-l")} />
      <span className={cn(mark, "top-[5.5rem] right-8 border-t border-r")} />
      <span className={cn(mark, "bottom-10 left-8 border-b border-l")} />
      <span className={cn(mark, "right-8 bottom-10 border-r border-b")} />
    </div>
  );
}
