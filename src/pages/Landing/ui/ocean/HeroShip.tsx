import type { CSSProperties } from "react";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion } from "framer-motion";
import { Pointer } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Boy, Captain, CrewDefs, Girl, Kid, Teacher } from "./Crew";
import { ringBell } from "./bell";
import { BUBBLE_MS, hush, speak } from "./voice";

/*
 * The hero: a ship with a speech therapist, three children and the dolphin.
 * Everyone on board answers a tap with a sound or a phrase to repeat, the
 * sail turns the pages of a sea alphabet, the bell rings. Each of them lights
 * a star on the ship's side; with all the stars the crew cheers.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const CREW = ["dolphin", "boy", "teacher", "girl", "kid", "sail"] as const;

type Mate = (typeof CREW)[number];
type Target = Mate | "bell";

/** Pictures of the sea alphabet, in the order of landing.ocean.ship.abc. */
const ABC_ART = [
  "jellyfish",
  "turtle",
  "school",
  "starfish",
  "chest",
  "coral",
] as const;

/** Tap areas and speech bubbles, in percent of the 1000 × 840 drawing. */
const SPOTS: Record<
  Target,
  {
    area: { left: number; top: number; width: number; height: number };
    /** Where the bubble's tail points, and to which side the bubble grows. */
    say: { x: number; y: number; grow: "left" | "center" | "right" };
  }
> = {
  sail: {
    area: { left: 32, top: 7, width: 43, height: 23 },
    say: { x: 53, y: 8, grow: "center" },
  },
  dolphin: {
    area: { left: 29, top: 28, width: 18, height: 28 },
    say: { x: 39, y: 30, grow: "center" },
  },
  teacher: {
    area: { left: 78, top: 33, width: 19, height: 34 },
    say: { x: 85, y: 31, grow: "left" },
  },
  girl: {
    area: { left: 11, top: 38, width: 21, height: 33 },
    say: { x: 20, y: 37, grow: "right" },
  },
  boy: {
    area: { left: 47, top: 41, width: 17, height: 33 },
    say: { x: 55, y: 40, grow: "center" },
  },
  kid: {
    area: { left: 64, top: 46, width: 15, height: 26 },
    say: { x: 74, y: 45, grow: "left" },
  },
  bell: {
    area: { left: 92, top: 24, width: 10, height: 12 },
    say: { x: 97, y: 24, grow: "left" },
  },
};

const PENNANT = {
  "--t": "3.2s",
  transformBox: "fill-box",
  transformOrigin: "0% 50%",
} as Vars;

/** The ship's side from the deck line down; the bow points at the title. */
const SHEER = "M36 468C180 590 350 620 510 620C690 620 838 592 966 508";
const HULL = `${SHEER}C958 640 920 750 850 850H230C140 752 66 620 36 468Z`;

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: 12 + ((i * 47) % 78),
  color: ["#ffc94d", "#ff7f8e", "#58b4ff", "#5cc48d", "#c7b5ff"][i % 5],
  dx: ((i * 37) % 120) - 60,
  dy: -90 - ((i * 53) % 130),
  letter: ["А", "О", "У", "М", "Р", "Ш"][i % 6],
}));

export function HeroShip({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const [taps, setTaps] = useState<Partial<Record<Target, number>>>({});
  const [active, setActive] = useState<Target | null>(null);
  const [hot, setHot] = useState<Target | null>(null);
  const [cheer, setCheer] = useState(0);
  const timer = useRef<number>();

  const abc = useMemo(
    () =>
      t("landing.ocean.ship.abc")
        .split("\n")
        .map((line) => line.split("|"))
        .map(([letter = "", word = ""]) => ({ letter, word })),
    [t],
  );
  const page = (taps.sail ?? 0) % abc.length;
  const { letter, word } = abc[page];

  const found = CREW.filter((mate) => taps[mate]).length;

  useEffect(
    () => () => {
      hush();
      window.clearTimeout(timer.current);
    },
    [],
  );

  const phrases = (who: Target) =>
    who === "sail"
      ? [`${letter} — ${word}`]
      : t(`landing.ocean.ship.${who}`).split("\n");

  const hideIn = (ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(null), ms);
  };

  const say = (who: Target) => {
    const next = { ...taps, [who]: (taps[who] ?? 0) + 1 };
    const complete =
      CREW.every((mate) => next[mate]) && !CREW.every((mate) => taps[mate]);

    setTaps(next);
    setActive(who);
    if (complete) setCheer((n) => n + 1);
    if (who === "bell") ringBell();

    const lines =
      who === "sail"
        ? abc.length
        : t(`landing.ocean.ship.${who}`).split("\n").length;
    // The first tap turns the sail to its second page.
    const n = who === "sail" ? next.sail! : next[who]! - 1;

    // The bubble stays for as long as the phrase sounds.
    speak(
      `${i18n.language}/${who === "bell" ? who : `${who}-${(n % lines) + 1}`}`,
      (how) => {
        hideIn(BUBBLE_MS[how]);
        if (complete && how !== "cut") speak(`${i18n.language}/done`);
      },
    );
    hideIn(9000);
  };

  const line = (who: Target) => {
    const list = phrases(who);

    return list[((taps[who] ?? 1) - 1) % list.length];
  };

  /** A new key restarts the hop on every tap. */
  const hopKey = (who: Mate) => `${who}-${taps[who] ?? 0}-${cheer}`;
  /** Hops on every tap, lifts a little under the pointer. */
  const hopClass = (who: Mate, hop = "ocean-hop") =>
    cn(
      "transition-[translate] duration-300",
      (taps[who] || cheer > 0) && hop,
      hot === who && "-translate-y-2",
    );
  const talking = (who: Mate) => active === who || (cheer > 0 && !active);

  return (
    <div className={cn("relative", className)}>
      <div className="ocean-rock relative">
        <svg
          aria-hidden="true"
          className="block w-full select-none overflow-visible"
          viewBox="0 0 1000 840"
        >
          <defs>
            <CrewDefs />
            {(
              [
                ["cloth", "#ffffff", "#e4f0ff"],
                ["coral", "#ff7a4a", "#f2452a"],
                ["yellow", "#ffd52e", "#ffb300"],
                ["hull", "#ffbd3f", "#f58f27"],
                ["inside", "#a34f1c", "#7d3813"],
                ["rail", "#3aa0ff", "#0b6be0"],
                ["glass", "#c9ecff", "#4fb0ff"],
              ] as const
            ).map(([id, from, to]) => (
              <linearGradient
                key={id}
                id={`hs-${id}`}
                x1="0"
                x2="0"
                y1="0"
                y2="1"
              >
                <stop offset="0" stopColor={from} />
                <stop offset="1" stopColor={to} />
              </linearGradient>
            ))}
            <clipPath id="hs-hull-clip">
              <path d={HULL} />
            </clipPath>
            {/* The air above the deck and the hull: nobody sticks out below */}
            <clipPath id="hs-deck-clip">
              <path d="M-400-600H1500V508H966C958 640 920 750 850 850H230C140 752 66 620 36 468H-400Z" />
            </clipPath>
          </defs>

          {/* Ropes */}
          <path
            d="M530 24 50 470M530 24 938 220"
            fill="none"
            opacity=".9"
            stroke="#fff3d6"
            strokeWidth="4"
          />

          {/* Main mast with its pennant */}
          <path
            className="ocean-sway"
            d="M538 12C574-6 596 24 636 8C620 24 620 38 634 50C596 62 574 36 538 50Z"
            fill="url(#hs-coral)"
            style={PENNANT}
          />
          <rect fill="#b8652f" height="600" rx="9" width="20" x="520" y="8" />
          <rect fill="#8f4a20" height="600" rx="4" width="8" x="532" y="8" />

          {/* Jib towards the bow */}
          <path
            d="M318 214C244 288 158 362 74 444C146 408 226 384 326 372C308 322 306 268 318 214Z"
            fill="url(#hs-yellow)"
          />
          <path
            d="M318 214C296 268 292 326 300 376L326 372C308 322 306 268 318 214Z"
            fill="#f09a00"
          />

          {/* Mizzen mast with the bell */}
          <rect fill="#b8652f" height="360" rx="7" width="16" x="930" y="176" />
          <rect fill="#8f4a20" height="360" rx="3" width="6" x="940" y="176" />
          <path
            className="ocean-sway"
            d="M946 178C970 166 986 188 1012 176C1000 188 1000 198 1010 208C986 216 970 196 946 206Z"
            fill="url(#hs-yellow)"
            style={{ ...PENNANT, "--delay": "-1.2s" } as Vars}
          />
          <path
            d="M938 224h34"
            stroke="#b8652f"
            strokeLinecap="round"
            strokeWidth="10"
          />
          <g
            key={`bell-${taps.bell ?? 0}`}
            className={cn(taps.bell && "ocean-ring-bell")}
            style={
              { transformBox: "fill-box", transformOrigin: "50% 0%" } as Vars
            }
          >
            <circle cx="970" cy="291" fill="#e08a00" r="7" />
            <path
              d="M970 228c4 0 6 3 6 8 12 3 17 13 17 24 0 12 2 19 9 26H938c7-7 9-14 9-26 0-11 5-21 17-24 0-5 2-8 6-8Z"
              fill="url(#hs-yellow)"
            />
            <path
              d="M976 236c12 3 17 13 17 24 0 12 2 19 9 26h-20c4-16 2-36-6-50Z"
              fill="#f09a00"
            />
          </g>

          {/* The sail: a page of the sea alphabet */}
          <rect fill="#b8652f" height="16" rx="8" width="436" x="312" y="54" />
          <g
            key={`sail-${taps.sail ?? 0}-${taps.teacher ?? 0}`}
            className={cn((taps.sail || taps.teacher) && "ocean-billow")}
            style={
              { transformBox: "fill-box", transformOrigin: "50% 0%" } as Vars
            }
          >
            <path
              d="M332 66C430 54 630 54 728 66C764 124 766 186 746 250C650 224 410 224 314 250C294 186 296 124 332 66Z"
              fill="url(#hs-cloth)"
            />
            <path
              d="M728 66C764 124 766 186 746 250C732 246 716 243 700 240C724 180 722 120 696 63C708 64 718 65 728 66Z"
              fill="#c8dfff"
            />
            <path
              d="M332 66C430 54 630 54 728 66L738 84C632 70 428 70 322 84Z"
              fill="url(#hs-coral)"
            />
            <text
              className="ocean-title"
              fill="#0c86ff"
              fontSize="132"
              textAnchor="middle"
              x="424"
              y="196"
            >
              {letter}
            </text>
            <image
              height="108"
              href={`/illustrations/sea/${ABC_ART[page % ABC_ART.length]}.svg`}
              width="180"
              x="514"
              y="84"
            />
            <text
              className="ocean-title"
              fill="#0b2a5c"
              fontSize="34"
              textAnchor="middle"
              x="604"
              y="220"
            >
              {word}
            </text>
          </g>

          {/* Inside of the ship, behind the crew */}
          <path
            d="M36 468C260 536 740 562 966 508C838 592 690 620 510 620C350 620 180 590 36 468Z"
            fill="url(#hs-inside)"
          />
          <path
            d="M36 468C260 536 740 562 966 508"
            fill="none"
            stroke="#0b5cc2"
            strokeLinecap="round"
            strokeWidth="12"
          />

          {/* The crew */}
          <g clipPath="url(#hs-deck-clip)">
            <g className="ocean-idle" style={{ "--delay": "-0.3s" } as Vars}>
              <g
                key={hopKey("dolphin")}
                className={hopClass("dolphin", "ocean-leap")}
              >
                <g transform="translate(270 223) scale(.331)">
                  <Captain talking={talking("dolphin")} />
                </g>
              </g>
            </g>
            <g className="ocean-idle" style={{ "--delay": "-1.7s" } as Vars}>
              <g key={hopKey("teacher")} className={hopClass("teacher")}>
                <g transform="translate(722 242) scale(.4)">
                  <Teacher letter={letter} talking={talking("teacher")} />
                </g>
              </g>
            </g>
            <g className="ocean-idle" style={{ "--delay": "-0.7s" } as Vars}>
              <g key={hopKey("girl")} className={hopClass("girl")}>
                <g transform="translate(80 304) scale(.285)">
                  <Girl talking={talking("girl")} />
                </g>
              </g>
            </g>
            <g className="ocean-idle" style={{ "--delay": "-1.1s" } as Vars}>
              <g key={hopKey("boy")} className={hopClass("boy")}>
                <g transform="translate(446 326) scale(.27)">
                  <Boy talking={talking("boy")} />
                </g>
              </g>
            </g>
            <g className="ocean-idle" style={{ "--delay": "-2.3s" } as Vars}>
              <g key={hopKey("kid")} className={hopClass("kid")}>
                <g transform="translate(644 372) scale(.265)">
                  <Kid talking={talking("kid")} />
                </g>
              </g>
            </g>
          </g>

          {/* The side of the ship */}
          <g clipPath="url(#hs-hull-clip)">
            <path d="M0 440h1000v420H0z" fill="url(#hs-hull)" />
            <path
              d="M966 508C958 640 920 750 850 850H650C790 780 868 680 880 556Z"
              fill="#d96f1c"
              opacity=".4"
            />
            <g
              fill="none"
              opacity=".5"
              stroke="#d8761c"
              strokeLinecap="round"
              strokeWidth="5"
            >
              <path d="M30 522C180 644 350 674 510 674C690 674 838 646 976 562" />
              <path d="M30 576C180 698 350 728 510 728C690 728 838 700 976 616" />
              <path d="M150 582v44M876 610v46M200 662v42M812 682v44" />
            </g>
            <path
              d="M0 748C180 800 340 812 510 812C690 812 850 794 1000 740V860H0Z"
              fill="url(#hs-coral)"
              stroke="#fff"
              strokeWidth="11"
            />
          </g>
          <path
            d={SHEER}
            fill="none"
            stroke="url(#hs-rail)"
            strokeLinecap="round"
            strokeWidth="28"
          />
          <path
            d={SHEER}
            fill="none"
            stroke="#8fcbff"
            strokeLinecap="round"
            strokeWidth="7"
            transform="translate(0 -7)"
          />

          {/* Porthole and life ring */}
          <circle cx="206" cy="668" fill="#fff" r="36" />
          <circle cx="206" cy="668" fill="url(#hs-glass)" r="25" />
          <path
            d="M190 664C194 652 204 647 214 648"
            fill="none"
            stroke="#fff"
            strokeLinecap="round"
            strokeWidth="7"
          />
          <circle
            cx="806"
            cy="664"
            fill="none"
            r="28"
            stroke="#fff"
            strokeWidth="20"
          />
          <circle
            cx="806"
            cy="664"
            fill="none"
            r="28"
            stroke="#ff5c36"
            strokeDasharray="22 21.98"
            strokeWidth="20"
          />

          {/* A gull rests on the bow */}
          <g className="ocean-idle" style={{ "--delay": "-2.9s" } as Vars}>
            <g transform="translate(130 92) scale(-.8 .8)">
              <path
                d="M66 468v26M82 468v28"
                stroke="#ff8a1f"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <path
                d="M22 452C40 456 48 446 58 438C66 430 76 428 84 428C82 412 94 400 108 402C122 404 128 418 122 430C116 452 104 476 74 476C50 476 34 466 22 452Z"
                fill="#fff"
              />
              <path
                d="M14 446C36 452 46 436 66 434C84 434 94 446 88 456C70 470 34 464 14 446Z"
                fill="#a9c3e6"
              />
              <path
                d="M14 446C24 450 32 448 38 446C40 454 34 458 28 456Z"
                fill="#33507e"
              />
              <path
                d="M123 412L144 420C142 426 130 428 122 426Z"
                fill="#ffb000"
              />
              <circle cx="110" cy="414" fill="#071330" r="4.5" />
            </g>
          </g>

          {/* The board with the task, later with the praise */}
          <rect
            fill="#fff"
            height="92"
            rx="26"
            stroke="#ffd84f"
            strokeWidth="7"
            width="436"
            x="292"
            y="642"
          />
          <text
            className="ocean-title"
            fill="#0b2a5c"
            fontSize="29"
            textAnchor="middle"
            x="510"
            y="677"
          >
            {found === CREW.length
              ? t("landing.ocean.ship.done")
              : t("landing.ocean.ship.hint")}
          </text>

          {/* A star for everyone who has spoken */}
          {CREW.map((mate, i) => (
            <g
              key={mate}
              transform={`translate(${380 + i * 52} 707) scale(.78)`}
            >
              <path
                key={taps[mate] ? "on" : "off"}
                className={cn(
                  "transition-colors duration-300",
                  taps[mate] && "ocean-star",
                )}
                d="M0-21 6-7 21-5.5 9.5 4.5 13 19.5 0 11.5-13 19.5-9.5 4.5-21-5.5-6-7Z"
                fill={taps[mate] ? "#ffc600" : "#d3e2f5"}
                stroke={taps[mate] ? "#ffc600" : "#d3e2f5"}
                strokeLinejoin="round"
                strokeWidth="7"
              />
            </g>
          ))}
        </svg>

        {/* Real buttons over the drawing */}
        {(Object.keys(SPOTS) as Target[]).map((who) => (
          <button
            key={who}
            aria-label={t(`landing.ocean.ship.label.${who}`)}
            className="pointer-events-auto absolute cursor-pointer rounded-3xl outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-4 focus-visible:ring-white"
            style={{
              left: `${SPOTS[who].area.left}%`,
              top: `${SPOTS[who].area.top}%`,
              width: `${SPOTS[who].area.width}%`,
              height: `${SPOTS[who].area.height}%`,
            }}
            type="button"
            onClick={() => say(who)}
            onPointerEnter={() => setHot(who)}
            onPointerLeave={() => setHot(null)}
          />
        ))}

        {/* Until the first tap the sail shows where to press */}
        {found === 0 && (
          <span
            aria-hidden="true"
            className="ocean-tap-hint pointer-events-none absolute left-[71%] top-[23%] flex h-9 w-9 items-center justify-center rounded-full text-[#8a4b00] lg:h-12 lg:w-12"
          >
            <Pointer className="h-5 w-5 lg:h-6 lg:w-6" strokeWidth={2.5} />
          </span>
        )}

        {/* All stars: letters fly over the deck */}
        {cheer > 0 &&
          CONFETTI.map((c, i) => (
            <span
              key={`${cheer}-${i}`}
              aria-hidden="true"
              className="ocean-treasure ocean-title pointer-events-none absolute top-[42%] text-2xl md:text-4xl"
              style={
                {
                  left: `${c.left}%`,
                  color: c.color,
                  "--dx": `${c.dx}px`,
                  "--dy": `${c.dy}px`,
                  animationDelay: `${(i % 6) * 0.07}s`,
                } as Vars
              }
            >
              {c.letter}
            </span>
          ))}

        {/* What the crew says */}
        <div aria-live="polite">
          <AnimatePresence mode="wait">
            {active && (
              <Bubble
                key={`${active}-${taps[active]}`}
                spot={SPOTS[active].say}
                text={line(active)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Bubble({
  text,
  spot,
}: {
  text: string;
  spot: { x: number; y: number; grow: "left" | "center" | "right" };
}) {
  const shift = { left: "-82%", center: "-50%", right: "-18%" }[spot.grow];

  return (
    <motion.span
      animate={{ opacity: 1, scale: 1, y: "-100%", x: shift }}
      className="pointer-events-none absolute z-10 w-max max-w-[11.5rem] rounded-2xl bg-white px-3.5 py-2 text-center text-sm font-extrabold leading-snug text-ink shadow-pop md:max-w-[15rem] md:px-4 md:py-2.5 md:text-lg"
      exit={{ opacity: 0, scale: 0.85, y: "-100%", x: shift }}
      initial={{ opacity: 0, scale: 0.5, y: "-80%", x: shift }}
      style={{ left: `${spot.x}%`, top: `${spot.y - 2}%` }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
    >
      {text}
      <span
        aria-hidden="true"
        className="absolute -bottom-1.5 h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[3px] bg-white"
        style={{
          left: { left: "82%", center: "50%", right: "18%" }[spot.grow],
        }}
      />
    </motion.span>
  );
}
