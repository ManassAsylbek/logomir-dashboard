import type { CSSProperties } from "react";

import { useEffect, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { SeaFriend } from "./SeaFriend";
import { BUBBLE_MS, speak } from "./voice";

/*
 * The bottom of the sea under the footer. Three things on it answer a tap:
 * the chest opens and throws out golden letters (the best treasure is a
 * child's first words), the starfish spins, the shell rocks.
 */

const SEA = "/illustrations/sea";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** What flies out of the chest: coins with letters and pearls. */
const TREASURE = [
  { dx: -90, dy: -120, letter: "А" },
  { dx: -40, dy: -165, letter: "" },
  { dx: 10, dy: -190, letter: "Б" },
  { dx: 60, dy: -150, letter: "" },
  { dx: 105, dy: -110, letter: "В" },
  { dx: -125, dy: -70, letter: "" },
  { dx: 135, dy: -60, letter: "Р" },
  { dx: -15, dy: -120, letter: "Л" },
];

const DECOR = "pointer-events-none absolute select-none";

/** Plants keep to the sides: the middle belongs to the ship. */
const PLANTS: { src: string; place: string; t?: string; delay?: string }[] = [
  {
    src: "seaweed",
    place: "bottom-[23%] left-[3%] hidden w-[4.5rem] md:block",
    t: "7s",
  },
  {
    src: "coral",
    place: "bottom-[24%] left-[9%] hidden w-24 md:block",
  },
  {
    src: "seaweed-2",
    place: "bottom-[24%] left-[16%] hidden w-20 2xl:block",
    t: "6s",
    delay: "-2s",
  },
  {
    src: "seaweed-2",
    place: "bottom-[24%] right-[17%] hidden w-20 2xl:block",
    t: "6.5s",
    delay: "-1s",
  },
  {
    src: "seaweed",
    place: "bottom-[23%] right-[2%] w-10 md:w-16",
    t: "8s",
    delay: "-3s",
  },
];

export function SeaFloor({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const [chest, setChest] = useState(0);
  const [star, setStar] = useState(0);
  const [shell, setShell] = useState(0);
  const [toast, setToast] = useState(false);

  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hideIn = (ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(false), ms);
  };

  const openChest = () => {
    setChest((n) => n + 1);
    setToast(true);
    speak(`${i18n.language}/treasure`, (how) => hideIn(BUBBLE_MS[how]));
    hideIn(9000);
  };

  return (
    <div className={cn("pointer-events-none relative h-56 md:h-72", className)}>
      {/* Everything that grows or lies here stands behind the sand with its
          base below the sand line, so nothing hangs in the water. */}
      {PLANTS.map((plant) => (
        <img
          key={plant.place}
          alt=""
          className={cn(DECOR, plant.place, plant.t && "ocean-sway")}
          src={`${SEA}/${plant.src}.svg`}
          style={{ "--t": plant.t, "--delay": plant.delay } as Vars}
        />
      ))}

      {/* Treasure chest */}
      <div className="pointer-events-auto absolute bottom-[25%] left-[3%] w-[4.5rem] md:left-auto md:right-[7.5%] md:w-32">
        <AnimatePresence>
          {toast && (
            <motion.p
              key={chest}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              aria-live="polite"
              className="absolute bottom-[115%] left-0 z-10 w-max max-w-[15rem] rounded-2xl md:left-1/2 md:-translate-x-1/2 bg-white px-4 py-2.5 text-center text-sm font-extrabold leading-snug text-ink shadow-pop after:absolute after:-bottom-1.5 after:left-8 after:h-3 after:w-3 after:rotate-45 after:bg-white md:max-w-xs md:text-base md:after:left-1/2 md:after:-translate-x-1/2"
              exit={{ opacity: 0, y: 6 }}
              initial={{ opacity: 0, y: 14, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
            >
              ✨ {t("landing.ocean.treasure")}
            </motion.p>
          )}
        </AnimatePresence>
        {chest > 0 &&
          TREASURE.map((item, n) => (
            <span
              key={`${chest}-${n}`}
              aria-hidden="true"
              className={cn(
                "ocean-treasure pointer-events-none absolute left-1/2 top-[30%] flex items-center justify-center rounded-full text-[11px] font-black text-[#8a5200] md:text-xs",
                item.letter
                  ? "h-6 w-6 bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffc94d_55%,#e09a1f)] shadow-[0_0_10px_rgba(255,201,77,0.8)] md:h-7 md:w-7"
                  : "h-3.5 w-3.5 bg-[radial-gradient(circle_at_35%_30%,#fff,#e8e4ff)] shadow-[0_0_8px_rgba(255,255,255,0.9)]",
              )}
              style={
                {
                  "--dx": `${item.dx}px`,
                  "--dy": `${item.dy}px`,
                  animationDelay: `${n * 0.04}s`,
                } as Vars
              }
            >
              {item.letter}
            </span>
          ))}
        <button
          aria-label={t("landing.ocean.chest")}
          className="relative block w-full cursor-pointer rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-white/80"
          type="button"
          onClick={openChest}
        >
          <img
            key={chest}
            alt=""
            className={cn(
              "w-full transition-transform duration-300 hover:-translate-y-1",
              chest > 0 && "ocean-wiggle",
            )}
            draggable={false}
            src={`${SEA}/chest.svg`}
          />
        </button>
      </div>

      <img
        alt=""
        className={cn(DECOR, "inset-x-0 bottom-0 h-[45%] w-full")}
        src={`${SEA}/floor.svg`}
      />

      {/* A crab that runs sideways along the sand */}
      <div className="ocean-scuttle pointer-events-none absolute bottom-[17%] left-[7%] hidden w-20 lg:block">
        <SeaFriend who="crab" />
      </div>

      <button
        aria-label={t("landing.ocean.starfish")}
        className="pointer-events-auto absolute bottom-[5%] left-[8%] w-10 md:bottom-[14%] cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/80 md:left-[30%] md:w-14"
        type="button"
        onClick={() => setStar((n) => n + 1)}
      >
        <img
          key={star}
          alt=""
          className={cn("w-full rotate-12", star > 0 && "ocean-twirl")}
          draggable={false}
          src={`${SEA}/starfish.svg`}
        />
      </button>
      <button
        aria-label={t("landing.ocean.shell")}
        className="pointer-events-auto absolute bottom-[19%] right-[27%] w-9 md:bottom-[10%] cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/80 md:right-[30%] md:w-12"
        type="button"
        onClick={() => setShell((n) => n + 1)}
      >
        <img
          key={shell}
          alt=""
          className={cn("w-full origin-bottom", shell > 0 && "ocean-wiggle")}
          draggable={false}
          src={`${SEA}/shell.svg`}
        />
      </button>
    </div>
  );
}
