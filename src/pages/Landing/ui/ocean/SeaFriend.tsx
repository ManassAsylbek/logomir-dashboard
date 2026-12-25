import type { CSSProperties } from "react";

import { useEffect, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { useTranslation } from "react-i18next";

import { BUBBLE_MS, speak } from "./voice";

/*
 * Sea creatures that answer a tap with a sound to repeat. They swim in the
 * lanes between the sections and wait while they are talking.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export type Friend = "submarine" | "whale" | "octopus" | "puffer" | "crab";

export function SeaFriend({
  who,
  className,
  flip,
  onTalk,
}: {
  who: Friend;
  className?: string;
  /** Looks to the left. */
  flip?: boolean;
  onTalk?: (talking: boolean) => void;
}) {
  const { t, i18n } = useTranslation();
  const [taps, setTaps] = useState(0);
  const [talking, setTalking] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hideIn = (ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTalking(false);
      onTalk?.(false);
    }, ms);
  };

  const talk = () => {
    setTaps((n) => n + 1);
    setTalking(true);
    onTalk?.(true);
    speak(`${i18n.language}/${who}`, (how) => hideIn(BUBBLE_MS[how]));
    hideIn(9000);
  };

  return (
    <div className={cn("relative", className)}>
      <button
        aria-label={t("landing.ocean.lanes.label", {
          who: t(`landing.ocean.lanes.names.${who}`),
        })}
        className="pointer-events-auto block w-full cursor-pointer rounded-[2rem] outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-4 focus-visible:ring-white/80"
        type="button"
        onClick={talk}
      >
        <span key={taps} className={cn("block", taps > 0 && "ocean-boing")}>
          <img
            alt=""
            className={cn(
              "w-full transition-transform duration-300 hover:scale-105",
              flip && "-scale-x-100",
            )}
            draggable={false}
            loading="lazy"
            src={`/illustrations/sea/${who}.svg`}
          />
        </span>
      </button>
      <div aria-live="polite">
        <AnimatePresence>
          {talking && (
            <motion.p
              key={taps}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: 0 }}
              className="pointer-events-none absolute bottom-[96%] left-1/2 z-10 w-max max-w-[13rem] rounded-2xl bg-white px-4 py-2 text-center text-sm font-extrabold leading-snug text-ink shadow-pop after:absolute after:-bottom-1.5 after:left-1/2 after:h-3 after:w-3 after:-translate-x-1/2 after:rotate-45 after:bg-white md:max-w-[16rem] md:text-base"
              exit={{ opacity: 0, scale: 0.85, x: "-50%" }}
              initial={{ opacity: 0, scale: 0.6, x: "-50%", y: 10 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
            >
              {t(`landing.ocean.lanes.${who}`)}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** A strip of open water between two sections with one swimmer in it. */
export function SwimLane({
  who,
  back,
  seconds = 34,
  start = 0.4,
  size,
  fish = "clownfish",
}: {
  who: Friend;
  /** Swims from right to left. */
  back?: boolean;
  seconds?: number;
  /** Where the swimmer is when the page opens, 0…1 of its way. */
  start?: number;
  size: string;
  /** The little fish that follow it. */
  fish?: "clownfish" | "seahorse";
}) {
  const lane = useRef<HTMLDivElement>(null);
  // Swims only while the lane is on the screen, so it is never found empty.
  const seen = useInView(lane);
  const [waits, setWaits] = useState(false);
  // The drawings look to the right.
  const small = cn("absolute w-9 md:w-14", back && "-scale-x-100");
  const src = `/illustrations/sea/${fish}.svg`;

  return (
    <div
      ref={lane}
      className="pointer-events-none relative z-[1] -my-6 h-40 md:-my-10 md:h-56"
    >
      <div
        className={cn(
          "ocean-lane absolute left-0 top-1/2 -mt-[4.5rem] w-max md:-mt-24",
          back && "ocean-lane-back",
        )}
        style={
          {
            "--t": `${seconds}s`,
            "--delay": `${-seconds * start}s`,
            animationPlayState: waits || !seen ? "paused" : undefined,
          } as Vars
        }
      >
        <div className="ocean-float" style={{ "--t": "5s" } as Vars}>
          <SeaFriend className={size} flip={back} who={who} onTalk={setWaits} />
          <img
            alt=""
            className={cn(
              small,
              back ? "-right-14 top-2" : "-left-14 top-2",
              back ? "md:-right-24" : "md:-left-24",
            )}
            loading="lazy"
            src={src}
          />
          <img
            alt=""
            className={cn(
              small,
              back
                ? "-right-24 bottom-1 scale-75 md:-right-40"
                : "-left-24 bottom-1 scale-75 md:-left-40",
            )}
            loading="lazy"
            src={src}
          />
        </div>
      </div>
    </div>
  );
}
