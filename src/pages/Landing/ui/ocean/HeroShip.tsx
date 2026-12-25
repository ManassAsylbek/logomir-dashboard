import type { CSSProperties } from "react";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion } from "framer-motion";
import { Pointer } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Boy, CrewDefs, Girl, Kid, Teacher } from "./Crew";
import { ringBell } from "./bell";

import { Dolphin } from "@/shared/ui/brand";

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

/** Tap areas and speech bubbles, in percent of the 900 × 800 drawing. */
const SPOTS: Record<
  Target,
  {
    area: { left: number; top: number; width: number; height: number };
    /** Where the bubble's tail points, and to which side the bubble grows. */
    say: { x: number; y: number; grow: "left" | "center" | "right" };
  }
> = {
  sail: {
    area: { left: 33, top: 8, width: 43, height: 27 },
    say: { x: 54, y: 9, grow: "center" },
  },
  dolphin: {
    area: { left: 7, top: 41, width: 22, height: 27 },
    say: { x: 17, y: 41, grow: "right" },
  },
  boy: {
    area: { left: 30, top: 47, width: 15, height: 24 },
    say: { x: 38, y: 47, grow: "center" },
  },
  teacher: {
    area: { left: 46, top: 36, width: 17, height: 36 },
    say: { x: 54, y: 36, grow: "center" },
  },
  girl: {
    area: { left: 64, top: 47, width: 14, height: 24 },
    say: { x: 71, y: 47, grow: "center" },
  },
  kid: {
    area: { left: 79, top: 42, width: 14, height: 25 },
    say: { x: 86, y: 41, grow: "left" },
  },
  bell: {
    area: { left: 90, top: 27, width: 10, height: 13 },
    say: { x: 95, y: 27, grow: "left" },
  },
};

const PENNANT = {
  "--t": "3.2s",
  transformBox: "fill-box",
  transformOrigin: "0% 50%",
} as Vars;

/** The ship's side from the deck line down; the bow points at the title. */
const SHEER = "M44 446C190 560 330 588 470 588C630 588 752 566 868 492";

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: 12 + ((i * 47) % 78),
  color: ["#ffc94d", "#ff7f8e", "#58b4ff", "#5cc48d", "#c7b5ff"][i % 5],
  dx: ((i * 37) % 120) - 60,
  dy: -90 - ((i * 53) % 130),
  letter: ["А", "О", "У", "М", "Р", "Ш"][i % 6],
}));

export function HeroShip({ className }: { className?: string }) {
  const { t } = useTranslation();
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

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const phrases = (who: Target) =>
    who === "sail"
      ? [`${letter} — ${word}`]
      : t(`landing.ocean.ship.${who}`).split("\n");

  const say = (who: Target) => {
    const next = { ...taps, [who]: (taps[who] ?? 0) + 1 };

    setTaps(next);
    setActive(who);
    if (who === "bell") ringBell();
    if (CREW.every((mate) => next[mate]) && !CREW.every((mate) => taps[mate])) {
      setCheer((n) => n + 1);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(null), 3600);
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
          viewBox="0 0 900 800"
        >
          <defs>
            <CrewDefs />
            <linearGradient id="hs-wood" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#ffdca0" />
              <stop offset="1" stopColor="#dd9a4c" />
            </linearGradient>
            <linearGradient id="hs-gold" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffe48f" />
              <stop offset="1" stopColor="#f7b32f" />
            </linearGradient>
            <linearGradient id="hs-cloth" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#dcebff" />
            </linearGradient>
            <linearGradient id="hs-coral" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ff9d9d" />
              <stop offset="1" stopColor="#f3677f" />
            </linearGradient>
            <linearGradient id="hs-yellow" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffe38a" />
              <stop offset="1" stopColor="#ffbe3d" />
            </linearGradient>
            <linearGradient id="hs-hull" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#d9e9fb" />
            </linearGradient>
            <linearGradient id="hs-bottom" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#4aa9fb" />
              <stop offset="1" stopColor="#1c62d6" />
            </linearGradient>
            <clipPath id="hs-hull-clip">
              <path
                d={`${SHEER}C862 610 830 716 762 800H206C126 716 70 590 44 446Z`}
              />
            </clipPath>
          </defs>

          {/* Ropes */}
          <path
            d="M488 26 58 452M488 26 856 262"
            fill="none"
            opacity=".85"
            stroke="#fff3d6"
            strokeWidth="4"
          />

          {/* Main mast with its pennant */}
          <path
            className="ocean-sway"
            d="M496 14C530-2 552 26 590 10C574 26 574 38 588 50C552 62 530 36 496 50Z"
            fill="url(#hs-coral)"
            style={PENNANT}
          />
          <rect
            fill="url(#hs-wood)"
            height="580"
            rx="9"
            width="18"
            x="479"
            y="10"
          />

          {/* Jib towards the bow */}
          <path
            d="M284 236C214 300 150 356 84 432C150 400 226 372 292 366C276 326 274 280 284 236Z"
            fill="url(#hs-yellow)"
          />
          <path
            d="M262 282C254 306 254 326 260 348"
            fill="none"
            opacity=".6"
            stroke="#fff"
            strokeLinecap="round"
            strokeWidth="9"
          />

          {/* Mizzen mast with the bell */}
          <rect
            fill="url(#hs-wood)"
            height="330"
            rx="7"
            width="14"
            x="849"
            y="196"
          />
          <path
            className="ocean-sway"
            d="M862 198C884 188 898 206 922 196C912 206 912 214 921 222C898 230 884 214 862 222Z"
            fill="url(#hs-yellow)"
            style={{ ...PENNANT, "--delay": "-1.2s" } as Vars}
          />
          <path
            d="M856 232h34"
            fill="none"
            stroke="url(#hs-wood)"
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
            <path
              d="M888 236v8M868 288c6-6 7-14 7-24 0-10 5-18 13-18s13 8 13 18c0 10 1 18 7 24Z"
              fill="url(#hs-gold)"
              stroke="#d98f1a"
              strokeLinejoin="round"
              strokeWidth="3"
            />
            <circle cx="888" cy="293" fill="#d98f1a" r="6" />
          </g>

          {/* The sail: a page of the sea alphabet */}
          <rect
            fill="url(#hs-wood)"
            height="16"
            rx="8"
            width="408"
            x="286"
            y="62"
          />
          <g
            key={`sail-${taps.sail ?? 0}-${taps.teacher ?? 0}`}
            className={cn((taps.sail || taps.teacher) && "ocean-billow")}
            style={
              { transformBox: "fill-box", transformOrigin: "50% 0%" } as Vars
            }
          >
            <path
              d="M306 74C400 62 580 62 674 74C712 138 714 208 694 276C606 246 374 246 286 276C266 208 268 138 306 74Z"
              fill="url(#hs-cloth)"
            />
            <path
              d="M306 74C400 62 580 62 674 74L682 90C586 77 394 77 298 90Z"
              fill="#ff8492"
            />
            <path
              d="M292 118C282 164 282 208 292 248"
              fill="none"
              stroke="#fff"
              strokeLinecap="round"
              strokeWidth="10"
            />
            <text
              className="ocean-title"
              fill="#0b6fd0"
              fontSize="136"
              textAnchor="middle"
              x="394"
              y="208"
            >
              {letter}
            </text>
            <image
              height="118"
              href={`/illustrations/sea/${ABC_ART[page % ABC_ART.length]}.svg`}
              width="180"
              x="482"
              y="92"
            />
            <text
              className="ocean-title"
              fill="#17406f"
              fontSize="34"
              textAnchor="middle"
              x="572"
              y="240"
            >
              {word}
            </text>
          </g>

          {/* Railing */}
          <g stroke="#fff" strokeLinecap="round" strokeWidth="9">
            {RAIL.map(([x, y]) => (
              <path key={x} d={`M${x} ${y + 6}v-42`} />
            ))}
          </g>
          <path
            d="M250 517C330 540 400 548 470 548C600 548 712 534 836 474"
            fill="none"
            stroke="url(#hs-gold)"
            strokeLinecap="round"
            strokeWidth="11"
          />

          {/* The crew, from the bow to the stern */}
          <g className="ocean-idle" style={{ "--delay": "-0.3s" } as Vars}>
            <g
              key={hopKey("dolphin")}
              className={hopClass("dolphin", "ocean-leap")}
            >
              <Dolphin height="242" width="222" x="66" y="328" />
            </g>
          </g>
          <g transform="translate(344 452)">
            <g className="ocean-idle" style={{ "--delay": "-1.1s" } as Vars}>
              <g key={hopKey("boy")} className={hopClass("boy")}>
                <Boy talking={talking("boy")} />
              </g>
            </g>
          </g>
          <g transform="translate(782 432) scale(.92)">
            <g className="ocean-idle" style={{ "--delay": "-2.3s" } as Vars}>
              <g key={hopKey("kid")} className={hopClass("kid")}>
                <Kid talking={talking("kid")} />
              </g>
            </g>
          </g>
          <g transform="translate(488 386)">
            <g className="ocean-idle" style={{ "--delay": "-1.7s" } as Vars}>
              <g key={hopKey("teacher")} className={hopClass("teacher")}>
                <Teacher letter={letter} talking={talking("teacher")} />
              </g>
            </g>
          </g>
          <g transform="translate(644 456)">
            <g className="ocean-idle" style={{ "--delay": "-0.7s" } as Vars}>
              <g key={hopKey("girl")} className={hopClass("girl")}>
                <Girl talking={talking("girl")} />
              </g>
            </g>
          </g>

          {/* The side of the ship */}
          <g clipPath="url(#hs-hull-clip)">
            <path d="M0 420h900v400H0z" fill="url(#hs-hull)" />
            <path
              d="M40 486C190 596 330 624 470 624C630 624 756 602 874 528"
              fill="none"
              stroke="#ff8492"
              strokeWidth="9"
            />
            <path
              d="M0 726Q460 776 900 726V820H0Z"
              fill="url(#hs-bottom)"
              stroke="#ff8492"
              strokeWidth="12"
            />
          </g>
          <path
            d={SHEER}
            fill="none"
            stroke="#f7b32f"
            strokeLinecap="round"
            strokeWidth="24"
          />
          <path
            d={SHEER}
            fill="none"
            stroke="#ffe48f"
            strokeLinecap="round"
            strokeWidth="9"
            transform="translate(0 -5)"
          />

          {/* Little hands on the rail */}
          <g fill="url(#crew-skin)">
            <circle cx="382" cy="575" r="13" />
            <circle cx="446" cy="580" r="13" />
            <circle cx="606" cy="575" r="13" />
          </g>
          <circle cx="744" cy="548" fill="url(#crew-skin-warm)" r="12" />

          {/* The task, later the praise */}
          <text
            className="ocean-title"
            fill="#17406f"
            fontSize="31"
            textAnchor="middle"
            x="470"
            y="664"
          >
            {found === CREW.length
              ? t("landing.ocean.ship.done")
              : t("landing.ocean.ship.hint")}
          </text>

          {/* A star for everyone who has spoken */}
          {CREW.map((mate, i) => (
            <g
              key={mate}
              transform={`translate(${330 + i * 56} ${706 - Math.abs(i - 2.5) * 3})`}
            >
              <path
                key={taps[mate] ? "on" : "off"}
                className={cn(
                  "transition-colors duration-300",
                  taps[mate] && "ocean-star",
                )}
                d="M0-21 6-7 21-5.5 9.5 4.5 13 19.5 0 11.5-13 19.5-9.5 4.5-21-5.5-6-7Z"
                fill={taps[mate] ? "#ffc12e" : "#c9dcf2"}
                stroke={taps[mate] ? "#ffc12e" : "#c9dcf2"}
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
            className="ocean-tap-hint pointer-events-none absolute left-[70.5%] top-[29%] flex h-9 w-9 items-center justify-center rounded-full text-[#8a4b00] lg:h-12 lg:w-12"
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

const RAIL = [
  [262, 556],
  [300, 566],
  [412, 584],
  [560, 584],
  [704, 566],
  [832, 512],
] as const;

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
