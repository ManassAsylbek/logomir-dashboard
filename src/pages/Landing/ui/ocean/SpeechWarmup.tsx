import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";

import { useEffect, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { INNER, SECTION, btn } from "../components/landingUi";

import { Reveal, SeaHeading } from "./Ocean";
import { hush, speak } from "./voice";

import { Dolphin } from "@/shared/ui/brand";

/*
 * «Разминка для речи»: two small games that speech therapists use to start a
 * lesson, made playful with the sea of the page.
 *  1. Syllables: pop a bubble and say its syllable out loud.
 *  2. Long breath: the child breathes out slowly while a grown-up holds the
 *     button; the dolphin blows bubbles for as long as the breath lasts.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Open syllables that work in Russian and in Kyrgyz alike, and their clips. */
const CLIPS: Record<string, string> = {
  МА: "ma",
  ПА: "pa",
  БА: "ba",
  ДА: "da",
  ТА: "ta",
  НА: "na",
  ЛА: "la",
  РА: "ra",
  СА: "sa",
  ША: "sha",
  ЖА: "zha",
  МУ: "mu",
  ЛО: "lo",
  РЫ: "ry",
  СИ: "si",
  КУ: "ku",
};
const SYLLABLES = Object.keys(CLIPS);

/** Where each bubble rises: lane (0..1), size, speed, sway and tint. */
const LANES = [
  {
    x: 0.03,
    size: 84,
    t: 9.6,
    delay: -1.2,
    dx: 14,
    sy: 34,
    tint: "255 168 184",
  },
  {
    x: 0.2,
    size: 72,
    t: 8.2,
    delay: -5.4,
    dx: -12,
    sy: 62,
    tint: "255 224 138",
  },
  {
    x: 0.38,
    size: 92,
    t: 10.6,
    delay: -3.1,
    dx: 16,
    sy: 26,
    tint: "139 227 168",
  },
  {
    x: 0.57,
    size: 76,
    t: 8.8,
    delay: -7.2,
    dx: -14,
    sy: 56,
    tint: "199 181 255",
  },
  {
    x: 0.76,
    size: 88,
    t: 9.9,
    delay: -2.4,
    dx: 12,
    sy: 40,
    tint: "155 211 255",
  },
  {
    x: 0.96,
    size: 70,
    t: 7.9,
    delay: -4.7,
    dx: -10,
    sy: 70,
    tint: "255 197 107",
  },
];

/** Lanes shown on narrow phones, so the bubbles keep room between them. */
const PHONE_LANES = new Set([0, 2, 3, 5]);

const GOAL = 10;
const BREATH_TARGET = 5;

/* ─── Syllables ────────────────────────────────────────────────────────── */

interface Slot {
  syl: string;
  key: number;
  /** A new bubble starts from the bottom instead of mid-way. */
  fresh: boolean;
}

interface Burst {
  id: number;
  x: number;
  y: number;
}

let uid = 0;
const nextId = () => ++uid;

function nextSyllable(taken: string[]) {
  const free = SYLLABLES.filter((s) => !taken.includes(s));

  return free[Math.floor(Math.random() * free.length)] ?? SYLLABLES[0];
}

function SyllableGame() {
  const { t, i18n } = useTranslation();
  const tankRef = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<Slot[]>(() =>
    LANES.map((_, i) => ({
      syl: SYLLABLES[i * 2],
      key: nextId(),
      fresh: false,
    })),
  );
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [said, setSaid] = useState<{ id: number; syl: string } | null>(null);
  const [count, setCount] = useState(0);
  const done = count >= GOAL;

  const pop = (i: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    const tank = tankRef.current?.getBoundingClientRect();
    const b = e.currentTarget.getBoundingClientRect();
    const syl = slots[i].syl;

    if (tank) {
      const burst = {
        id: nextId(),
        x: b.left + b.width / 2 - tank.left,
        y: b.top + b.height / 2 - tank.top,
      };

      setBursts((list) => [...list, burst]);
      window.setTimeout(
        () => setBursts((list) => list.filter((x) => x.id !== burst.id)),
        700,
      );
    }
    const last = count + 1 >= GOAL;

    speak(`syl/${CLIPS[syl]}`, (how) => {
      if (last && how !== "cut") speak(`${i18n.language}/game-done`);
    });
    setSaid({ id: nextId(), syl });
    setCount((c) => c + 1);
    setSlots((list) =>
      list.map((s, j) =>
        j === i
          ? {
              syl: nextSyllable(list.map((x) => x.syl)),
              key: nextId(),
              fresh: true,
            }
          : s,
      ),
    );
  };

  const restart = () => {
    setCount(0);
    setSaid(null);
  };

  return (
    <div ref={tankRef} className="absolute inset-0">
      {/* Bubbles with syllables */}
      {slots.map((slot, i) => {
        const lane = LANES[i];

        return (
          <button
            key={slot.key}
            aria-label={t("landing.ocean.game.bubble", { syl: slot.syl })}
            className={cn(
              "ocean-game-bubble absolute -bottom-[120px] cursor-pointer items-center justify-center rounded-full text-[22px] font-black tracking-wide text-[#0b3d7a] outline-none [text-shadow:0_1px_0_rgba(255,255,255,0.6)] focus-visible:ring-4 focus-visible:ring-white md:text-[26px]",
              PHONE_LANES.has(i) ? "flex" : "hidden sm:flex",
              done && "pointer-events-none opacity-40",
            )}
            disabled={done}
            style={
              {
                left: `calc((100% - ${lane.size}px) * ${lane.x})`,
                width: lane.size,
                height: lane.size,
                background: `radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.95), rgb(${lane.tint} / 0.92) 36%, rgb(${lane.tint} / 0.7) 78%)`,
                boxShadow: `inset 0 0 0 2.5px rgb(255 255 255 / 0.8), inset 0 -8px 16px rgb(255 255 255 / 0.25), 0 10px 24px -10px rgb(0 30 90 / 0.5)`,
                "--t": `${lane.t}s`,
                "--delay": slot.fresh ? "0s" : `${lane.delay}s`,
                "--dx": `${lane.dx}px`,
                "--sy": lane.sy,
              } as Vars
            }
            type="button"
            onClick={(e) => pop(i, e)}
          >
            <span
              aria-hidden="true"
              className="absolute left-[20%] top-[16%] h-[16%] w-[11%] rotate-[35deg] rounded-full bg-white/90"
            />
            {slot.syl}
          </button>
        );
      })}

      {/* Pops */}
      {bursts.map((b) => (
        <span
          key={b.id}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ left: b.x, top: b.y }}
        >
          <span className="ocean-ring absolute left-0 top-0 h-24 w-24 rounded-full border-[3px] border-white" />
          {[0, 1, 2, 3, 4, 5].map((n) => {
            const a = (n / 6) * Math.PI * 2;

            return (
              <span
                key={n}
                className="ocean-drop absolute left-0 top-0 h-2.5 w-2.5 rounded-full bg-white"
                style={
                  {
                    "--dx": `${Math.cos(a) * 58}px`,
                    "--dy": `${Math.sin(a) * 58}px`,
                  } as Vars
                }
              />
            );
          })}
        </span>
      ))}

      {/* Score: pearls on a string */}
      <div className="absolute left-4 top-4 flex items-center gap-2.5 rounded-full bg-[#0a3c86]/45 px-3.5 py-2 ring-1 ring-inset ring-white/25 backdrop-blur-sm md:left-6 md:top-6">
        <span className="sr-only">{t("landing.ocean.game.progress")}</span>
        <span aria-hidden="true" className="flex gap-1">
          {Array.from({ length: GOAL }, (_, n) => (
            <span
              key={n}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-all duration-300",
                n < count
                  ? "scale-110 bg-[radial-gradient(circle_at_35%_30%,#fff,#ffe6a8)] shadow-[0_0_8px_rgba(255,230,160,0.9)]"
                  : "bg-white/25",
              )}
            />
          ))}
        </span>
        <span className="text-sm font-extrabold tabular-nums text-white">
          {Math.min(count, GOAL)}/{GOAL}
        </span>
      </div>

      {/* What to say */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center text-center md:top-8"
      >
        <AnimatePresence mode="popLayout">
          {said ? (
            <motion.div
              key={said.id}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="flex flex-col items-center"
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              initial={{ opacity: 0, scale: 0.5, y: 12 }}
              transition={{ type: "spring", stiffness: 380, damping: 18 }}
            >
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/85">
                {t("landing.ocean.game.say")}
              </span>
              <span className="text-[56px] font-black leading-none text-white [text-shadow:0_4px_18px_rgba(0,30,90,0.45)] md:text-[72px]">
                {said.syl}!
              </span>
            </motion.div>
          ) : (
            <motion.span
              key="hint"
              animate={{ opacity: 1 }}
              className="max-w-[16rem] rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-inset ring-white/30 backdrop-blur-sm md:max-w-none md:text-base"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
            >
              {t("landing.ocean.game.hint")}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Ten syllables: well done */}
      <AnimatePresence>
        {done && (
          <motion.div
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0a3c86]/60 px-6 text-center backdrop-blur-[3px]"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
          >
            <motion.div
              animate={{ scale: 1, rotate: 0 }}
              initial={{ scale: 0.4, rotate: -20 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
            >
              <Dolphin className="w-28 motion-safe:animate-bob md:w-36" />
            </motion.div>
            <p className="text-2xl font-black leading-tight text-white text-balance md:text-3xl">
              {t("landing.ocean.game.doneTitle")}
            </p>
            <p className="max-w-md text-base font-semibold leading-relaxed text-white">
              {t("landing.ocean.game.doneText")}
            </p>
            <div className="mt-1 flex flex-wrap justify-center gap-3">
              <button
                className={btn("secondary", "md")}
                type="button"
                onClick={restart}
              >
                {t("landing.ocean.game.again")}
              </button>
              <a className={btn("primary", "md")} href="#app">
                {t("landing.ocean.game.toApp")}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Long breath ──────────────────────────────────────────────────────── */

const BLOW = [
  { dx: -150, dy: -70, s: 18, t: 1.6, d: 0 },
  { dx: -230, dy: -120, s: 12, t: 2, d: 0.25 },
  { dx: -190, dy: -30, s: 22, t: 1.8, d: 0.5 },
  { dx: -260, dy: -160, s: 10, t: 2.2, d: 0.7 },
  { dx: -120, dy: -130, s: 14, t: 1.5, d: 0.95 },
  { dx: -210, dy: -80, s: 16, t: 1.9, d: 1.15 },
  { dx: -280, dy: -60, s: 9, t: 2.1, d: 1.35 },
  { dx: -170, dy: -170, s: 20, t: 2, d: 1.55 },
  { dx: -240, dy: -20, s: 12, t: 1.7, d: 1.75 },
];

function BreathGame() {
  const { t, i18n } = useTranslation();
  const [holding, setHolding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [best, setBest] = useState(0);
  const [result, setResult] = useState<"good" | "more" | null>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!holding) return;
    const id = window.setInterval(
      () => setElapsed((performance.now() - startedAt.current) / 1000),
      100,
    );

    return () => window.clearInterval(id);
  }, [holding]);

  const seconds = (value: number) =>
    t("landing.ocean.game.breathSeconds", {
      value: new Intl.NumberFormat(i18n.language === "kg" ? "ky" : "ru", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value),
    });

  const start = () => {
    if (holding) return;
    hush();
    startedAt.current = performance.now();
    setElapsed(0);
    setResult(null);
    setHolding(true);
  };

  const stop = () => {
    if (!holding) return;
    const s = (performance.now() - startedAt.current) / 1000;

    setHolding(false);
    setElapsed(s);
    // A quick tap is not a breath.
    if (s < 0.4) return;
    setBest((b) => Math.max(b, s));
    const verdict = s >= BREATH_TARGET ? "good" : "more";

    setResult(verdict);
    speak(`${i18n.language}/breath-${verdict}`);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    // Keep the hold even if the finger slides off the button.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Not every pointer can be captured; the hold still works.
    }
    start();
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      start();
    }
  };

  const onKeyUp = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") stop();
  };

  const progress = Math.min(elapsed / BREATH_TARGET, 1);
  const circle = 2 * Math.PI * 54;
  const shown = Math.min(BLOW.length, 3 + Math.floor(elapsed * 1.5));

  return (
    <div className="absolute inset-0 grid grid-rows-[1fr_auto] items-center px-5 pb-20 pt-6 md:grid-cols-2 md:grid-rows-1 md:px-12 md:pb-16">
      {/* The dolphin blows bubbles towards the button */}
      <div className="relative order-1 mx-auto w-40 md:order-2 md:w-64">
        <motion.div
          animate={
            holding ? { scale: 1.06, rotate: -4 } : { scale: 1, rotate: 0 }
          }
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
        >
          <Dolphin className="w-full motion-safe:animate-bob" />
        </motion.div>
        {holding &&
          BLOW.slice(0, shown).map((b, n) => (
            <span
              key={n}
              aria-hidden="true"
              className="ocean-blow absolute left-[6%] top-[40%] rounded-full bg-white/30 ring-2 ring-inset ring-white/85"
              style={
                {
                  width: b.s * 1.6,
                  height: b.s * 1.6,
                  "--dx": `${b.dx * 0.8}px`,
                  "--dy": `${b.dy}px`,
                  "--t": `${b.t}s`,
                  "--delay": `${b.d}s`,
                } as Vars
              }
            />
          ))}
      </div>

      <div className="order-2 flex flex-col items-center gap-4 text-center md:order-1">
        <p className="hidden max-w-sm text-base font-semibold leading-relaxed text-white md:block">
          {t("landing.ocean.game.breathHelp")}
        </p>
        <button
          aria-pressed={holding}
          className="group relative flex h-32 w-32 cursor-pointer touch-none select-none items-center justify-center rounded-full outline-none [-webkit-touch-callout:none] focus-visible:ring-4 focus-visible:ring-white md:h-36 md:w-36"
          type="button"
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onLostPointerCapture={stop}
          onPointerCancel={stop}
          onPointerDown={onPointerDown}
          onPointerUp={stop}
        >
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 120 120"
          >
            <circle
              cx="60"
              cy="60"
              fill="none"
              r="54"
              stroke="rgb(255 255 255 / 0.25)"
              strokeWidth="8"
            />
            <circle
              cx="60"
              cy="60"
              fill="none"
              r="54"
              stroke={progress >= 1 ? "#8BE3A8" : "#FFC94D"}
              strokeDasharray={circle}
              strokeDashoffset={circle * (1 - progress)}
              strokeLinecap="round"
              strokeWidth="8"
              style={{ transition: "stroke-dashoffset 0.1s linear" }}
            />
          </svg>
          <span
            className={cn(
              "flex h-[76%] w-[76%] flex-col items-center justify-center rounded-full bg-white text-ink shadow-[0_12px_28px_-10px_rgba(0,30,90,0.7)] transition-transform duration-200",
              holding ? "scale-95" : "group-hover:scale-105",
            )}
          >
            <span className="text-2xl font-black tabular-nums leading-none">
              {seconds(elapsed)}
            </span>
            <span className="mt-1 px-2 text-[11px] font-bold leading-tight text-gray-500">
              {t("landing.ocean.game.breathHold")}
            </span>
          </span>
        </button>
        <div aria-live="polite" className="min-h-[3.25rem]">
          {result && (
            <motion.p
              key={`${result}-${best}`}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg font-extrabold leading-snug text-white"
              initial={{ opacity: 0, y: 8 }}
            >
              {result === "good"
                ? `${t("landing.ocean.game.breathGood")} 🎉`
                : t("landing.ocean.game.breathMore")}
            </motion.p>
          )}
          {best > 0 && (
            <p className="text-sm font-semibold text-white/85">
              {t("landing.ocean.game.breathBest", { value: seconds(best) })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Section ──────────────────────────────────────────────────────────── */

type Mode = "syllables" | "breath";

export function SpeechWarmup() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>("syllables");
  const tankRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  // Bubbles stop rising while the tank is off screen.
  useEffect(() => {
    const el = tankRef.current;

    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );

    io.observe(el);

    return () => io.disconnect();
  }, []);

  const tabs: { id: Mode; label: string; icon: string }[] = [
    {
      id: "syllables",
      label: t("landing.ocean.game.tabSyllables"),
      icon: "🫧",
    },
    { id: "breath", label: t("landing.ocean.game.tabBreath"), icon: "🌬️" },
  ];

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="warmup">
      <div className={INNER}>
        <SeaHeading
          eyebrow={t("landing.ocean.game.eyebrow")}
          subtitle={t("landing.ocean.game.subtitle")}
          title={t("landing.ocean.game.title")}
        />
        <Reveal>
          <div className="mb-5 flex justify-center gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                aria-pressed={mode === tab.id}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white md:text-base",
                  mode === tab.id
                    ? "bg-white text-ink shadow-pop"
                    : "bg-white/10 text-white ring-1 ring-inset ring-white/30 hover:bg-white/20",
                )}
                type="button"
                onClick={() => setMode(tab.id)}
              >
                <span aria-hidden="true">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div
            ref={tankRef}
            className={cn(
              "relative h-[460px] overflow-hidden rounded-[36px] [clip-path:inset(0_round_36px)] md:[clip-path:inset(0_round_48px)] bg-[linear-gradient(180deg,#46b1ff_0%,#2189ec_50%,#0f63c6_100%)] shadow-[0_34px_70px_-30px_rgba(2,16,50,0.95)] ring-1 ring-inset ring-white/35 [container-type:size] md:h-[480px] md:rounded-[48px]",
              !visible && "ocean-paused",
            )}
          >
            {/* Glass shine and light from above */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -top-24 h-64 w-[55%] -rotate-12 rounded-full bg-white/15 blur-2xl"
            />
            {mode === "syllables" ? <SyllableGame /> : <BreathGame />}

            <img
              alt=""
              aria-hidden="true"
              className="ocean-sway pointer-events-none absolute bottom-6 left-3 w-12 md:left-8 md:w-20"
              src="/illustrations/sea/seaweed.svg"
              style={{ "--t": "6s" } as Vars}
            />
            <img
              alt=""
              aria-hidden="true"
              className="ocean-sway pointer-events-none absolute bottom-6 right-3 w-14 md:right-8 md:w-20"
              src="/illustrations/sea/seaweed-2.svg"
              style={{ "--t": "7s", "--delay": "-2s" } as Vars}
            />
            <img
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full md:h-20"
              src="/illustrations/sea/floor.svg"
            />
          </div>

          <p className="mx-auto mt-5 max-w-2xl text-center text-sm font-semibold leading-relaxed text-white md:text-base">
            <span aria-hidden="true">💡 </span>
            {mode === "syllables"
              ? t("landing.ocean.game.tipSyllables")
              : t("landing.ocean.game.tipBreath")}
          </p>
          {mode === "breath" && (
            <p className="mx-auto mt-2 max-w-md text-center text-sm leading-relaxed text-white/90 md:hidden">
              {t("landing.ocean.game.breathHelp")}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
