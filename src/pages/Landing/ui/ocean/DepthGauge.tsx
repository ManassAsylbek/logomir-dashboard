import { useEffect, useState } from "react";
import { cn } from "@heroui/theme";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslation } from "react-i18next";

import { Dolphin } from "@/shared/ui/brand";

/** How deep the sand is, in metres, for the readout. */
const FLOOR_METRES = 60;

const STOPS = [
  { id: "why", label: "landing.nav.whyUs" },
  { id: "about", label: "landing.about.storyEyebrow" },
  { id: "app", label: "landing.nav.app" },
  { id: "warmup", label: "landing.ocean.game.eyebrow" },
  { id: "lessons", label: "landing.nav.lessons" },
  { id: "how", label: "landing.howItWorks.eyebrow" },
  { id: "we-and-children", label: "landing.weAndChildren.eyebrow" },
  { id: "news", label: "landing.nav.news" },
  { id: "formats", label: "landing.nav.tariffs" },
] as const;

interface Stop {
  id: string;
  label: string;
  /** Where the section starts, 0…1 of the scrollable height. */
  at: number;
  /** Where it ends. */
  until: number;
}

/** Positions of the sections on the scale; sections that are absent drop out. */
function measure(): Stop[] {
  const doc = document.documentElement;
  const range = Math.max(1, doc.scrollHeight - window.innerHeight);

  return STOPS.flatMap((s) => {
    const el = document.getElementById(s.id);

    if (!el) return [];
    const top = el.getBoundingClientRect().top + window.scrollY;
    const clamp = (v: number) => Math.min(1, Math.max(0, v / range));

    return [
      {
        id: s.id,
        label: s.label,
        at: clamp(top - window.innerHeight * 0.4),
        until: clamp(top + el.offsetHeight - window.innerHeight * 0.4),
      },
    ];
  });
}

/**
 * A depth gauge at the side of the page: the dolphin swims down the scale as
 * the visitor scrolls, each section is a mark to jump to. On phones it is a
 * round "to the surface" bubble with the depth.
 */
export function DepthGauge() {
  const { t } = useTranslation();
  const { scrollY, scrollYProgress } = useScroll();
  const [stops, setStops] = useState<Stop[]>([]);
  const [metres, setMetres] = useState(0);
  const [progress, setProgress] = useState(0);
  const [underwater, setUnderwater] = useState(false);

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const dolphinTop = useTransform(smooth, (v) => `${v * 100}%`);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setProgress(v);
    setMetres(Math.round(v * FLOOR_METRES));
  });
  useMotionValueEvent(scrollY, "change", (v) => {
    setUnderwater(v > window.innerHeight * 0.6);
  });

  useEffect(() => {
    const update = () => setStops(measure());
    const ro = new ResizeObserver(update);

    update();
    ro.observe(document.body);
    window.addEventListener("resize", update);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const active = stops.find((s) => progress >= s.at && progress < s.until)?.id;
  const toSurface = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });

  return (
    <AnimatePresence>
      {underwater && (
        <>
          {/* Desktop: the scale */}
          <motion.nav
            key="gauge"
            animate={{ opacity: 1, x: 0 }}
            aria-label={t("landing.ocean.sections")}
            className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 xl:right-6 lg:flex"
            exit={{ opacity: 0, x: 24 }}
            initial={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex w-16 flex-col items-center rounded-2xl bg-[#04224f]/55 px-2 py-2 text-white ring-1 ring-inset ring-white/20 backdrop-blur-md">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                {t("landing.ocean.depth")}
              </span>
              <span className="text-lg font-black leading-tight tabular-nums">
                {metres}
                <span className="ml-0.5 text-xs font-bold">
                  {t("landing.ocean.meters")}
                </span>
              </span>
            </div>

            <div className="relative h-72 w-16">
              {/* Rope */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-[repeating-linear-gradient(to_bottom,rgb(255_255_255_/_0.55)_0_6px,transparent_6px_12px)]"
              />
              {stops.map((s) => (
                <a
                  key={s.id}
                  aria-current={active === s.id ? "location" : undefined}
                  className="group absolute left-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
                  href={`#${s.id}`}
                  style={{ top: `${s.at * 100}%` }}
                >
                  <span
                    className={cn(
                      "block rounded-full transition-all duration-300",
                      active === s.id
                        ? "h-3.5 w-3.5 bg-[#FFC94D] shadow-[0_0_12px_rgba(255,201,77,0.9)]"
                        : "h-2.5 w-2.5 bg-white/80 group-hover:bg-white",
                    )}
                  />
                  <span className="pointer-events-none absolute right-8 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-bold text-ink opacity-0 shadow-pop transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {t(s.label)}
                  </span>
                </a>
              ))}
              {/* The dolphin swims down */}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 w-11 -translate-x-[15%] -translate-y-1/2"
                style={{ top: dolphinTop }}
              >
                <Dolphin className="w-full -rotate-[18deg] drop-shadow-[0_4px_8px_rgba(0,20,60,0.4)]" />
              </motion.span>
            </div>

            <button
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-inset ring-white/30 backdrop-blur-md transition-colors hover:bg-white/25 outline-none focus-visible:ring-2 focus-visible:ring-white"
              title={t("landing.ocean.toSurface")}
              type="button"
              onClick={toSurface}
            >
              <span className="sr-only">{t("landing.ocean.toSurface")}</span>
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                viewBox="0 0 24 24"
              >
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </motion.nav>

          {/* Phones: one bubble */}
          <motion.button
            key="surface"
            animate={{ opacity: 1, scale: 1 }}
            className="fixed bottom-4 right-4 z-30 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_30%,rgb(255_255_255_/_0.55),rgb(255_255_255_/_0.18)_45%,rgb(4_34_79_/_0.55))] text-white shadow-[0_10px_24px_-8px_rgba(0,20,60,0.6)] ring-1 ring-inset ring-white/40 backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
            exit={{ opacity: 0, scale: 0.6 }}
            initial={{ opacity: 0, scale: 0.6 }}
            type="button"
            onClick={toSurface}
          >
            <span className="sr-only">{t("landing.ocean.toSurface")}</span>
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              viewBox="0 0 24 24"
            >
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
            <span
              aria-hidden="true"
              className="text-[11px] font-black leading-none tabular-nums"
            >
              {metres}
              {t("landing.ocean.meters")}
            </span>
          </motion.button>
        </>
      )}
    </AnimatePresence>
  );
}
