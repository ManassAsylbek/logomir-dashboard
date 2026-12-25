import type { CSSProperties, ReactNode } from "react";

import { useRef } from "react";
import { cn } from "@heroui/theme";
import { motion } from "framer-motion";

import { PointerBubbles } from "./PointerBubbles";

/*
 * The landing as a dive: under the sky of the hero the page is one sea that
 * gets deeper (and darker) towards the sand of the footer. White text stands
 * on it everywhere: even the lightest blue keeps 4.5:1 with white.
 */

/** Water colours from the surface down; the hero's last wave is the first. */
export const SEA = {
  surface: "#0b77d7",
  shallow: "#0866c4",
  mid: "#0752ab",
  deep: "#0a3c86",
  abyss: "#0a2f6e",
  floor: "#071d4a",
} as const;

const OCEAN_GRADIENT = `linear-gradient(180deg, ${SEA.surface} 0%, ${SEA.shallow} 14%, ${SEA.mid} 34%, #08479a 52%, ${SEA.deep} 68%, ${SEA.abyss} 84%, ${SEA.floor} 100%)`;

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* ─── Bubbles that rise past the visitor while they scroll ─────────────── */

const BUBBLES = [
  { left: 4, size: 14, t: 13, delay: -2, dx: 16 },
  { left: 9, size: 8, t: 10, delay: -7, dx: -10 },
  { left: 15, size: 30, t: 16, delay: -11, dx: 22, sound: "А" },
  { left: 23, size: 10, t: 12, delay: -4, dx: 12 },
  { left: 31, size: 6, t: 9, delay: -1, dx: -8 },
  { left: 38, size: 26, t: 14, delay: -9, dx: 14, sound: "Л" },
  { left: 47, size: 7, t: 11, delay: -5, dx: -12 },
  { left: 55, size: 28, t: 15, delay: -13, dx: 18, sound: "Р" },
  { left: 62, size: 9, t: 10, delay: -3, dx: 10 },
  { left: 70, size: 32, t: 17, delay: -8, dx: -20, sound: "Ш" },
  { left: 77, size: 8, t: 12, delay: -6, dx: 9 },
  { left: 84, size: 13, t: 13, delay: -12, dx: -14 },
  { left: 90, size: 6, t: 9, delay: -2.5, dx: 8 },
  { left: 96, size: 11, t: 14, delay: -10, dx: -10 },
];

/**
 * One screen of bubbles that sticks to the viewport while the sea scrolls by,
 * so they never show over the sky of the hero.
 */
function BubbleStream() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none sticky top-0 -z-10 -mb-[100svh] h-[100svh] overflow-hidden"
    >
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className={cn(
            "ocean-bubble items-center justify-center text-[13px] font-black text-white/90",
            i % 3 === 2 ? "hidden sm:flex" : "flex",
          )}
          style={
            {
              left: `${b.left}%`,
              width: b.size,
              height: b.size,
              "--t": `${b.t}s`,
              "--delay": `${b.delay}s`,
              "--dx": `${b.dx}px`,
            } as Vars
          }
        >
          {"sound" in b ? b.sound : null}
        </span>
      ))}
    </div>
  );
}

/* ─── Sea life in the background ───────────────────────────────────────── */

const sea = (name: string) => `/illustrations/sea/${name}.svg`;

function Creature({
  src,
  className,
  style,
}: {
  src: string;
  className?: string;
  style?: Vars;
}) {
  return (
    <img
      alt=""
      aria-hidden="true"
      className={cn("absolute select-none", className)}
      decoding="async"
      draggable={false}
      loading="lazy"
      src={src}
      style={style}
    />
  );
}

function SeaLife() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
    >
      {/* Sun rays through the surface */}
      <div className="absolute inset-x-0 top-0 h-[1500px] [mask-image:linear-gradient(to_bottom,transparent,#000_200px,transparent)]">
        {[
          { left: 6, w: 90, t: 9, delay: 0, skew: -16 },
          { left: 22, w: 140, t: 11, delay: -3, skew: -20 },
          { left: 44, w: 70, t: 8, delay: -5, skew: -14 },
          { left: 61, w: 160, t: 12, delay: -2, skew: -22 },
          { left: 83, w: 100, t: 10, delay: -6, skew: -18 },
        ].map((r) => (
          <span
            key={r.left}
            className="ocean-ray absolute -top-10 h-full origin-top bg-gradient-to-b from-white/30 via-white/10 to-transparent blur-md"
            style={
              {
                left: `${r.left}%`,
                width: r.w,
                "--t": `${r.t}s`,
                "--delay": `${r.delay}s`,
                "--skew": `${r.skew}deg`,
              } as Vars
            }
          />
        ))}
      </div>

      {/* Plankton glitters in the deep half */}
      <div className="ocean-plankton absolute inset-x-0 bottom-0 top-[42%] opacity-70 [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_85%,transparent)]" />

      {/* Swimmers cross the whole page */}
      <div className="absolute inset-x-0 top-[3.5%]">
        <Creature
          className="ocean-swim left-0 w-40 md:w-56"
          src={sea("turtle")}
          style={{ "--t": "58s", "--delay": "-14s" }}
        />
      </div>
      <div className="absolute inset-x-0 top-[19%]">
        <Creature
          className="ocean-swim-back left-0 w-36 opacity-90 md:w-48"
          src={sea("school")}
          style={{ "--t": "40s", "--delay": "-6s" }}
        />
      </div>
      <div className="absolute inset-x-0 top-[46%]">
        <Creature
          className="ocean-swim left-0 w-32 opacity-80 md:w-44"
          src={sea("school")}
          style={{ "--t": "46s", "--delay": "-30s" }}
        />
      </div>
      <div className="absolute inset-x-0 top-[63%]">
        <Creature
          className="ocean-swim-back left-0 w-36 md:w-52"
          src={sea("turtle")}
          style={{ "--t": "70s", "--delay": "-40s" }}
        />
      </div>

      {[
        { top: 12, src: "clownfish", w: "w-14 md:w-20", t: 36, d: -20 },
        { top: 27, src: "submarine", w: "w-36 md:w-52", t: 64, d: -22 },
        { top: 39, src: "puffer", w: "w-16 md:w-20", t: 52, d: -8 },
        { top: 55, src: "whale", w: "w-52 md:w-96", t: 90, d: -30 },
        { top: 69, src: "clownfish", w: "w-14 md:w-20", t: 34, d: -12 },
        { top: 78, src: "school", w: "w-32 md:w-44", t: 48, d: -26 },
      ].map((fish, i) => (
        <div
          key={fish.top}
          className="absolute inset-x-0"
          style={{ top: `${fish.top}%` }}
        >
          <Creature
            className={cn(
              "left-0 opacity-80",
              i % 2 ? "ocean-swim-back" : "ocean-swim",
              fish.w,
            )}
            src={sea(fish.src)}
            style={{ "--t": `${fish.t}s`, "--delay": `${fish.d}s` }}
          />
        </div>
      ))}
      <Creature
        className="ocean-float left-[2%] top-[24%] hidden w-14 lg:block xl:w-16"
        src={sea("seahorse")}
        style={{ "--t": "6s", "--delay": "-3s" }}
      />
      <Creature
        className="ocean-float right-[8%] top-[60%] hidden w-14 -scale-x-100 lg:block xl:w-16"
        src={sea("seahorse")}
        style={{ "--t": "6.5s" }}
      />

      {/* Jellyfish glow in the margins */}
      <Creature
        className="ocean-float right-[6%] top-[30%] hidden w-20 drop-shadow-[0_0_24px_rgba(255,150,200,0.55)] lg:block xl:w-24"
        src={sea("jellyfish")}
        style={{ "--t": "7s" }}
      />
      <Creature
        className="ocean-float left-[1.5%] top-[52%] w-14 drop-shadow-[0_0_24px_rgba(190,150,255,0.6)] md:w-20 xl:w-24"
        src={sea("jellyfish-violet")}
        style={{ "--t": "8s", "--delay": "-2s" }}
      />
      <Creature
        className="ocean-float right-[3%] top-[71%] lg:right-[6%] w-16 drop-shadow-[0_0_28px_rgba(255,150,200,0.6)] md:w-24"
        src={sea("jellyfish")}
        style={{ "--t": "9s", "--delay": "-4s" }}
      />
      <Creature
        className="ocean-float left-[3%] top-[84%] hidden w-16 drop-shadow-[0_0_24px_rgba(190,150,255,0.6)] lg:block"
        src={sea("jellyfish-violet")}
        style={{ "--t": "7.5s", "--delay": "-1s" }}
      />
    </div>
  );
}

/**
 * Sunlight broken by the waves, playing on the water near the surface:
 * two tiles of light that drift in different directions.
 */
function Caustics() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1600px] overflow-hidden opacity-50 mix-blend-soft-light [mask-image:linear-gradient(to_bottom,transparent,#000_320px,#000_45%,transparent)]"
    >
      <div
        className="ocean-caustic absolute -inset-[420px] bg-[length:420px_420px]"
        style={
          {
            backgroundImage: "url(/illustrations/sea/caustics.svg)",
            "--cx": "420px",
            "--cy": "-420px",
            "--t": "38s",
          } as Vars
        }
      />
      <div
        className="ocean-caustic absolute -inset-[600px] bg-[length:600px_600px] opacity-70"
        style={
          {
            backgroundImage: "url(/illustrations/sea/caustics.svg)",
            "--cx": "-600px",
            "--cy": "-600px",
            "--t": "54s",
          } as Vars
        }
      />
    </div>
  );
}

/** Everything under the hero: the sea, its life, and the page on top. */
export function Ocean({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      // -mt-1: the sea tucks under the hero, so no hairline of the waves'
      // anti-aliased edge shows between them.
      className="relative isolate -mt-1 text-white"
      style={{ background: OCEAN_GRADIENT }}
    >
      <SeaLife />
      <Caustics />
      <BubbleStream />
      {children}
      <PointerBubbles areaRef={ref} />
    </div>
  );
}

/* ─── Rolling waves ────────────────────────────────────────────────────── */

interface RollingWaveProps {
  color: string;
  /** Distance between crests, px: the wave moves by exactly one of them. */
  period?: number;
  crest?: number;
  /** Seconds for one period. */
  duration?: number;
  className?: string;
}

/** A row of water that rolls sideways without a seam. */
export function RollingWave({
  color,
  period = 520,
  crest = 34,
  duration = 14,
  className,
}: RollingWaveProps) {
  const p = period;
  // The crest spans y = 0…crest; the strip is a little taller, then solid.
  const h = crest + 4;
  const d = `M0 ${crest / 2}C${p * 0.17} ${-crest * 0.17} ${p * 0.33} ${-crest * 0.17} ${p / 2} ${crest / 2}S${p * 0.83} ${crest * 1.17} ${p} ${crest / 2}V${h}H0Z`;
  const tiles = Math.ceil(3840 / p) + 2;

  return (
    <div
      aria-hidden="true"
      className={cn("absolute inset-x-0 bottom-0 flex flex-col", className)}
    >
      <div className="relative shrink-0 overflow-hidden" style={{ height: h }}>
        <div
          className="ocean-roll absolute inset-y-0 left-0 flex"
          style={{ "--p": p, "--t": `${duration}s` } as Vars}
        >
          {Array.from({ length: tiles }, (_, i) => (
            <svg
              key={i}
              className="shrink-0"
              height={h}
              viewBox={`0 0 ${p} ${h}`}
              width={p}
            >
              <path d={d} fill={color} transform="translate(0 1)" />
            </svg>
          ))}
        </div>
      </div>
      <div className="-mt-px flex-1" style={{ background: color }} />
    </div>
  );
}

/* ─── Headings and reveal ──────────────────────────────────────────────── */

/** Hand-drawn yellow wave under a title. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-3 w-28 md:h-4 md:w-36", className)}
      fill="none"
      viewBox="0 0 140 16"
    >
      <motion.path
        d="M3 9c11-8 22-8 33 0s22 8 33 0 22-8 33 0 22 8 33 0"
        initial={{ pathLength: 0 }}
        stroke="#FFC94D"
        strokeLinecap="round"
        strokeWidth="5"
        transition={{ duration: 1.1, delay: 0.25, ease: "easeInOut" }}
        viewport={{ once: true, margin: "0px 0px -40px 0px" }}
        whileInView={{ pathLength: 1 }}
      />
    </svg>
  );
}

interface SeaHeadingProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "start";
  className?: string;
}

/** Section title on the water: a glass chip, a big white title, a squiggle. */
export function SeaHeading({
  title,
  eyebrow,
  subtitle,
  align = "center",
  className,
}: SeaHeadingProps) {
  const start = align === "start";

  return (
    <Reveal
      className={cn(
        "mb-10 flex flex-col gap-4 md:mb-14",
        start
          ? "items-center text-center md:items-start md:text-left"
          : "mx-auto max-w-3xl items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold text-white ring-1 ring-inset ring-white/35 backdrop-blur-sm">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-[#FFC94D] shadow-[0_0_10px_rgba(255,201,77,0.9)]"
          />
          {eyebrow}
        </span>
      )}
      <h2 className="text-[34px] font-black leading-[1.06] tracking-tight text-white text-balance [text-shadow:0_3px_0_rgb(3_40_100_/_0.25)] md:text-[54px]">
        {title}
      </h2>
      <Squiggle className="-mt-1" />
      {subtitle && (
        <p
          className={cn(
            "text-base font-medium leading-relaxed text-white text-pretty md:text-xl",
            !start && "max-w-2xl",
          )}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** How far it rises from, px. */
  y?: number;
  as?: "div" | "li";
  style?: CSSProperties;
}

/** Rises and fades in once it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 36,
  as = "div",
  style,
}: RevealProps) {
  const Tag = as === "li" ? motion.li : motion.div;

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      style={style}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {children}
    </Tag>
  );
}

/* ─── Small pieces ─────────────────────────────────────────────────────── */

/** A lifebuoy with a number: the steps of a process. */
export function Buoy({
  n,
  className,
}: {
  n: number | string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-[0_8px_18px_-6px_rgba(3,30,80,0.5)] md:h-16 md:w-16",
        "bg-[conic-gradient(#ff5d7d_0_45deg,#fff_45deg_90deg,#ff5d7d_90deg_135deg,#fff_135deg_180deg,#ff5d7d_180deg_225deg,#fff_225deg_270deg,#ff5d7d_270deg_315deg,#fff_315deg)]",
        className,
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-black text-ink tabular-nums ring-2 ring-[#ffd0da] md:h-10 md:w-10 md:text-xl">
        {n}
      </span>
    </span>
  );
}
