import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";

import { RollingWave, SEA, Squiggle } from "../ocean/Ocean";

import { btn } from "./landingUi";

import { Cloud, Dolphin } from "@/shared/ui/brand";
import { Balloon } from "@/shared/ui/brand/Scenery";

interface HeroSectionProps {
  /** Opens the booking wizard. */
  onBook: () => void;
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
});

/** A seagull: two curved strokes. */
const Gull = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 40 16">
    <path
      d="M2 12c6-8 12-8 18-1 6-7 12-7 18 1"
      stroke="#0b4f9c"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity=".55"
      strokeWidth="3"
    />
  </svg>
);

/** The sun with slowly turning rays. */
const Sun = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={className}>
    <div className="ocean-spin absolute -inset-[70%] rounded-full bg-[repeating-conic-gradient(rgb(255_241_168_/_0.55)_0_9deg,transparent_9deg_24deg)] [mask-image:radial-gradient(circle,#000_25%,transparent_68%)]" />
    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff6b8,#ffd21f_55%,#ffb800)] shadow-[0_0_80px_40px_rgba(255,232,120,0.55)]" />
  </div>
);

export function HeroSection({ onBook }: HeroSectionProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // Scroll: the dolphin dives, the sky drifts up, the text fades.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const diveY = useTransform(scrollYProgress, [0, 1], [0, 260]);
  const diveTurn = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const skyY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const textFade = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  // Pointer: near things move more than far ones.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 18 });
  const sy = useSpring(py, { stiffness: 50, damping: 18 });
  const farX = useTransform(sx, (v) => v * -14);
  const farY = useTransform(sy, (v) => v * -8);
  const nearX = useTransform(sx, (v) => v * 26);
  const nearY = useTransform(sy, (v) => v * 16);

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();

    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  // The last word of the title gets the yellow wave.
  // Tap the dolphin: it jumps out of the water and says hello.
  const jump = useAnimationControls();
  const [hello, setHello] = useState(0);
  const [helloOn, setHelloOn] = useState(false);

  useEffect(() => {
    if (!hello) return;
    setHelloOn(true);
    const id = window.setTimeout(() => setHelloOn(false), 2600);

    return () => window.clearTimeout(id);
  }, [hello]);

  const onDolphin = () => {
    setHello((n) => n + 1);
    if (reduceMotion) return;
    void jump.start({
      y: [0, -150, 0],
      rotate: [0, -16, 12, 0],
      transition: {
        y: { duration: 1, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] },
        rotate: { duration: 1, times: [0, 0.3, 0.75, 1] },
      },
    });
  };

  const words = t("landing.hero.title").trim().split(/\s+/);
  const lastWord = words.pop();
  const trust = t("landing.about.stats").split("\n")[1]?.split("|") ?? [];

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[max(46rem,100svh)] flex-col overflow-hidden bg-gradient-to-b from-[#4fb9fb] via-[#94dafe] via-60% to-[#d4f4ff]"
      onPointerMove={onPointerMove}
    >
      {/* Sky */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ y: skyY }}
      >
        <motion.div className="absolute inset-0" style={{ x: farX, y: farY }}>
          <Sun className="absolute right-[10%] top-[13%] h-16 w-16 md:left-[50%] md:right-auto md:top-[15%] md:h-24 md:w-24" />
          <Cloud className="absolute -left-10 top-[44%] w-32 text-white/80 motion-safe:animate-drift md:left-[38%] md:top-[36%] md:w-44" />
          <Cloud className="absolute -right-12 top-[30%] w-40 text-white/95 motion-safe:animate-drift md:right-[4%] md:top-[12%] md:w-60" />
          <Cloud className="absolute left-[18%] top-[9%] hidden w-28 text-white/60 motion-safe:animate-drift md:block" />
          <Gull className="absolute left-[62%] top-[26%] w-8 md:w-10" />
          <Gull className="absolute left-[69%] top-[31%] w-5 md:w-7" />
          <Gull className="absolute left-[8%] top-[24%] hidden w-7 md:block" />
        </motion.div>
      </motion.div>

      {/* Water behind the dolphin */}
      <RollingWave
        className="-z-10 h-[31%]"
        color="#80dcfb"
        crest={30}
        duration={22}
        period={620}
      />
      <RollingWave
        className="-z-10 h-[27%]"
        color="#45c6f6"
        crest={36}
        duration={16}
        period={480}
      />

      {/* Dolphin with the balloon: dives on scroll, follows the pointer */}
      <motion.div
        className="pointer-events-none absolute bottom-[9%] left-1/2 -z-10 w-[min(54vw,14rem)] -translate-x-1/2 md:bottom-[7%] md:left-auto md:right-[7%] md:w-[min(34vw,27rem)] md:translate-x-0"
        style={{ y: diveY, rotate: diveTurn }}
      >
        <motion.div style={{ x: nearX, y: nearY }}>
          <motion.button
            animate={jump}
            aria-label={t("landing.ocean.dolphinJump")}
            className="pointer-events-auto relative block w-full cursor-pointer rounded-[45%] outline-none focus-visible:ring-4 focus-visible:ring-white/80"
            type="button"
            onClick={onDolphin}
          >
            <span
              aria-hidden="true"
              className="relative block motion-safe:animate-bob"
            >
              <Dolphin className="w-full" />
              <Balloon className="absolute left-[80%] top-[-27%] w-[36%] origin-bottom motion-safe:animate-sway" />
            </span>
          </motion.button>
          <AnimatePresence>
            {helloOn && (
              <motion.span
                key={hello}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                aria-live="polite"
                className="pointer-events-none absolute bottom-[96%] left-1/2 w-max max-w-[12rem] -translate-x-1/2 rounded-2xl bg-white px-3.5 py-2 text-center text-sm font-extrabold leading-snug text-ink shadow-pop after:absolute after:-bottom-1.5 after:left-1/2 after:h-3 after:w-3 after:-translate-x-1/2 after:rotate-45 after:bg-white md:bottom-auto md:left-auto md:right-[62%] md:-top-2 md:max-w-[14rem] md:translate-x-0 md:text-left md:text-base md:after:left-auto md:after:right-5 md:after:translate-x-0"
                exit={{ opacity: 0, scale: 0.8 }}
                initial={{ opacity: 0, scale: 0.6, y: 10 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
              >
                {t("landing.ocean.dolphinHello")}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Water in front of the dolphin; the last row is the sea below */}
      <RollingWave
        className="-z-10 h-[21%]"
        color="#1fb0ee"
        crest={40}
        duration={13}
        period={560}
      />
      <RollingWave
        className="-z-10 h-[14%]"
        color="#1391e6"
        crest={30}
        duration={18}
        period={700}
      />
      <RollingWave
        className="-z-10 h-[7.5%]"
        color={SEA.surface}
        crest={24}
        duration={11}
        period={460}
      />

      {/* Splashes at the water line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[16%] left-1/2 -z-10 h-10 w-40 -translate-x-1/2 md:left-auto md:right-[14%] md:translate-x-0"
      >
        {[
          { l: 10, s: 10, d: 0, dx: -18 },
          { l: 30, s: 7, d: -0.5, dx: -6 },
          { l: 60, s: 9, d: -0.9, dx: 10 },
          { l: 82, s: 6, d: -0.3, dx: 20 },
        ].map((b) => (
          <span
            key={b.l}
            className="ocean-pop absolute bottom-0 rounded-full bg-white/90"
            style={
              {
                left: `${b.l}%`,
                width: b.s,
                height: b.s,
                "--delay": `${b.d}s`,
                "--dx": `${b.dx}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Copy */}
      <motion.div
        className="pointer-events-none mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-5 pt-28 text-center [&>*]:pointer-events-auto sm:px-8 md:items-start md:justify-center md:px-16 md:pb-48 md:pt-24 md:text-left"
        style={reduceMotion ? undefined : { y: textY, opacity: textFade }}
      >
        {trust.length === 2 && (
          <motion.span
            {...fadeUp(0)}
            className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-bold text-[#0b4f9c] shadow-[0_6px_20px_-8px_rgba(11,79,156,0.45)] backdrop-blur"
          >
            <span aria-hidden="true" className="text-[#ff6b8b]">
              ♥
            </span>
            <span className="tabular-nums">{trust[0]}</span> {trust[1]}
          </motion.span>
        )}

        <motion.h1
          {...fadeUp(0.1)}
          className="max-w-xl text-[36px] font-black leading-[1.05] tracking-tight text-ink text-balance md:max-w-[36rem] md:text-[56px] lg:text-[66px]"
        >
          {words.join(" ")}{" "}
          <span className="relative inline-block whitespace-nowrap text-[#0b6fd0]">
            {lastWord}
            <Squiggle className="absolute -bottom-2 left-0 h-3 w-full md:-bottom-3 md:h-4" />
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.25)}
          className="mt-6 max-w-md text-base font-semibold leading-relaxed text-[#0b4f9c] text-pretty md:mt-8 md:text-xl"
        >
          {t("landing.hero.subtitle")}
        </motion.p>

        <motion.div
          {...fadeUp(0.4)}
          className="mt-7 flex flex-col items-center gap-3 sm:flex-row md:mt-10"
        >
          <button
            className={btn("primary", "lg")}
            type="button"
            onClick={onBook}
          >
            {t("landing.hero.cta")}
          </button>
          <a
            className="group hidden min-h-14 items-center gap-2 rounded-[20px] px-5 text-lg font-bold text-[#0b4f9c] transition-colors hover:bg-white/50 sm:inline-flex md:min-h-16"
            href="#why"
          >
            {t("landing.ocean.dive")}
            <svg
              aria-hidden="true"
              className="h-5 w-5 transition-transform duration-300 motion-safe:group-hover:translate-y-1"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
            >
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll cue on the water */}
      <a
        aria-label={t("landing.ocean.dive")}
        className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs font-bold uppercase tracking-[0.2em] text-white/90 md:flex"
        href="#why"
      >
        <span className="flex h-9 w-6 justify-center rounded-full ring-2 ring-white/80">
          <span className="mt-1.5 h-2 w-1 rounded-full bg-white motion-safe:animate-bounce" />
        </span>
      </a>
    </section>
  );
}
