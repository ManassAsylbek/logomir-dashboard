import type { CSSProperties } from "react";

import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading, Squiggle } from "../ocean/Ocean";
import { Porthole, SubmarineCard } from "../ocean/SeaCards";

import { AppSection } from "./AppSection";
import { INNER, SECTION } from "./landingUi";

import { Dolphin } from "@/shared/ui/brand";

const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const splitStat = (line: string) => {
  const [value, label = ""] = line.split("|");

  return { value: value.trim(), label: label.trim() };
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Same order as landing.about.conditions. */
const CONDITION_ICONS = ["autism", "down", "cp", "delay", "speech"];

const MAIN_DIRECTIONS_META = [
  { tone: "cyan", icon: "/illustrations/specialists/speech.svg" },
  { tone: "blue", icon: "/illustrations/specialists/thinking.svg" },
  { tone: "peri", icon: "/illustrations/specialists/aba.svg" },
  { tone: "yellow", icon: "/illustrations/specialists/school.svg" },
] as const;

export function AboutSection() {
  const { t } = useTranslation();

  const stats = splitLines(t("landing.about.stats")).map(splitStat);
  const conditions = splitLines(t("landing.about.conditions"));
  const services = splitLines(t("landing.about.services"));
  const mainDirections = splitLines(t("landing.about.mainDirections")).map(
    splitStat,
  );
  const [missionLead, ...missionRest] = splitLines(
    t("landing.about.missionText"),
  );

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="about">
      <div className={cn(INNER, "grid grid-cols-1 gap-24 md:gap-36")}>
        {/* Story: a letter with the dolphin peeking over it, then bubbles */}
        <div className="grid gap-12 md:gap-16">
          <Reveal className="relative mt-16 md:mt-20">
            <Dolphin
              aria-hidden="true"
              className="absolute -top-[5.5rem] right-6 w-28 -rotate-6 motion-safe:animate-bob md:-top-32 md:right-14 md:w-40"
            />
            <div className="relative overflow-hidden rounded-[36px] bg-white px-6 pb-10 pt-12 text-center shadow-[0_30px_60px_-30px_rgba(2,24,70,0.8)] sm:px-10 md:rounded-[48px] md:px-16 md:pb-14 md:pt-16">
              {/* Paper lines */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0_35px,rgb(11_111_208_/_0.06)_35px_36px)]"
              />
              <span className="relative inline-flex items-center rounded-full bg-pastel-sky/55 px-4 py-1.5 text-sm font-bold text-deep-sky">
                {t("landing.about.storyEyebrow")}
              </span>
              <h2 className="relative mx-auto mt-4 max-w-3xl text-[32px] font-black leading-[1.08] tracking-tight text-ink text-balance md:text-5xl">
                {t("landing.about.storyTitle")}
              </h2>
              <Squiggle className="relative mx-auto mt-3" />
              <div className="relative mx-auto mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-gray-600 text-pretty md:mt-8 md:text-lg">
                <p>{t("landing.about.storyPara1")}</p>
                <p>{t("landing.about.storyPara2")}</p>
                <p>{t("landing.about.storyPara3")}</p>
              </div>
            </div>
          </Reveal>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 md:gap-10">
            {stats.map((s, i) => (
              <Reveal
                key={s.label}
                as="li"
                className="flex items-center gap-4 sm:flex-col sm:gap-0"
                delay={i * 0.1}
              >
                <span
                  className="ocean-float relative flex aspect-square w-28 shrink-0 flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,rgb(255_255_255_/_0.55),rgb(255_255_255_/_0.14)_42%,rgb(255_255_255_/_0.06)_70%)] ring-2 ring-inset ring-white/45 backdrop-blur-[2px] sm:w-full sm:max-w-[13rem]"
                  style={
                    { "--t": `${7 + i}s`, "--delay": `${-i * 1.5}s` } as Vars
                  }
                >
                  <span className="absolute left-[18%] top-[14%] h-[16%] w-[10%] rotate-[35deg] rounded-full bg-white/80" />
                  <span className="ocean-title text-[28px] leading-none text-white tabular-nums sm:text-5xl md:text-6xl">
                    {s.value}
                  </span>
                  <span className="mt-2 hidden max-w-[75%] text-center text-sm font-bold leading-snug text-white sm:block md:text-base">
                    {s.label}
                  </span>
                </span>
                <span className="text-lg font-bold leading-snug text-white sm:hidden">
                  {s.label}
                </span>
              </Reveal>
            ))}
          </ul>
        </div>

        <AppSection />

        {/* Conditions: portholes */}
        <div>
          <SeaHeading title={t("landing.about.conditionsTitle")} />
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 md:grid-cols-5 md:gap-x-7">
            {conditions.map((c, i) => (
              <Reveal
                key={c}
                as="li"
                className={cn(
                  "group flex flex-col items-center gap-4 text-center",
                  i === conditions.length - 1 &&
                    conditions.length % 2 === 1 &&
                    "col-span-2 mx-auto w-1/2 sm:col-span-1 sm:w-auto",
                )}
                delay={i * 0.07}
              >
                <Porthole
                  className="w-full"
                  src={`/illustrations/conditions/${CONDITION_ICONS[i] ?? "speech"}.svg`}
                />
                <p className="text-base font-bold leading-snug text-white md:text-lg">
                  {c}
                </p>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mx-auto mt-12 max-w-2xl rounded-3xl bg-white/10 px-6 py-4 text-center text-base font-semibold leading-relaxed text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm md:mt-16 md:text-lg">
            {t("landing.about.conditionsClosing")}
          </Reveal>
        </div>

        {/* Mission: the dolphin says it */}
        <Reveal className="relative flex flex-col items-center gap-8 text-center md:flex-row md:gap-14 md:text-left">
          <div className="relative shrink-0">
            <span
              aria-hidden="true"
              className="absolute inset-[8%] rounded-full bg-[#7fd3ff]/30 blur-3xl"
            />
            <Dolphin
              aria-hidden="true"
              className="relative w-44 motion-safe:animate-bob md:w-72"
            />
            {[
              { l: 62, b: 92, s: 14, d: 0 },
              { l: 72, b: 104, s: 9, d: -1.2 },
              { l: 80, b: 112, s: 6, d: -2.1 },
            ].map((b) => (
              <span
                key={b.l}
                aria-hidden="true"
                className="ocean-float absolute rounded-full bg-white/70 ring-1 ring-white"
                style={
                  {
                    left: `${b.l}%`,
                    bottom: `${b.b}%`,
                    width: b.s,
                    height: b.s,
                    "--t": "4s",
                    "--delay": `${b.d}s`,
                  } as Vars
                }
              />
            ))}
          </div>
          <blockquote className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-2 -top-14 font-serif text-[120px] leading-none text-[#FFC94D] md:-left-10 md:-top-16 md:text-[160px]"
            >
              “
            </span>
            <p className="ocean-title relative text-[28px] leading-tight text-white text-balance md:text-[44px]">
              {missionLead}
            </p>
            {missionRest.length > 0 && (
              <p className="relative mt-4 text-lg font-semibold leading-relaxed text-white text-pretty md:text-2xl">
                {missionRest.join(" ")}
              </p>
            )}
          </blockquote>
        </Reveal>

        {/* Main directions */}
        <div>
          <SeaHeading
            eyebrow={t("landing.about.mainDirectionsEyebrow")}
            subtitle={t("landing.about.mainDirectionsSubtitle")}
            title={t("landing.about.mainDirectionsTitle")}
          />
          <div className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-2 lg:gap-y-12">
            {mainDirections.map((d, i) => {
              const meta = MAIN_DIRECTIONS_META[i];

              if (!meta) return null;

              return (
                <Reveal key={d.value} delay={(i % 2) * 0.08}>
                  <SubmarineCard icon={meta.icon} index={i} tone={meta.tone}>
                    <h3 className="text-xl leading-tight text-ink md:text-2xl">
                      {d.value}
                    </h3>
                    <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink-soft">
                      {d.label}
                    </p>
                  </SubmarineCard>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Services: bubbles */}
        <div>
          <SeaHeading title={t("landing.about.servicesTitle")} />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {services.map((s, i) => (
              <Reveal
                key={s}
                as="li"
                className={cn(
                  "group flex flex-col items-center gap-4 text-center",
                  i === services.length - 1 &&
                    services.length % 2 === 1 &&
                    "col-span-2 sm:col-span-1",
                )}
                delay={i * 0.07}
              >
                <span
                  className="ocean-float relative flex h-32 w-32 items-center justify-center rounded-full bg-[radial-gradient(circle_at_50%_45%,#ffffff_55%,#dff1ff)] shadow-[0_18px_34px_-16px_rgba(2,24,70,0.85),inset_0_-8px_18px_rgba(11,111,208,0.12)] md:h-36 md:w-36"
                  style={
                    {
                      "--t": `${5 + (i % 3)}s`,
                      "--delay": `${-i * 0.8}s`,
                    } as Vars
                  }
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-[16%] top-[12%] h-[18%] w-[11%] rotate-[35deg] rounded-full bg-[#cfe9ff]"
                  />
                  <img
                    alt=""
                    aria-hidden="true"
                    className="ocean-jelly h-20 w-20 object-contain transition-transform duration-500 group-hover:scale-110 md:h-24 md:w-24"
                    decoding="async"
                    loading="lazy"
                    src={`/illustrations/directions/${i + 1}.svg`}
                  />
                </span>
                <p className="max-w-[12rem] text-base font-bold leading-snug text-white md:text-lg">
                  {s}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* Closing */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="ocean-title text-2xl leading-snug text-white text-balance md:text-4xl">
            {t("landing.about.closingTag")}
          </p>
          <Squiggle className="mx-auto mt-4" />
        </Reveal>
      </div>
    </section>
  );
}
