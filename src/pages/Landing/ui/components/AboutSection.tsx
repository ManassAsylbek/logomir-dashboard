import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { AppSection } from "./AppSection";
import {
  CARD,
  CARD_HOVER,
  Eyebrow,
  INNER,
  SECTION,
  SHEET,
  SUBHEADING,
  SectionHeading,
  TITLE,
} from "./landingUi";

import { Dolphin, PASTEL } from "@/shared/ui/brand";

const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const splitStat = (line: string) => {
  const [value, label = ""] = line.split("|");

  return { value: value.trim(), label: label.trim() };
};

const TILE_TONES = ["pink", "yellow", "sky", "peri", "mint"] as const;

const STAT_TONES = ["sky", "yellow", "mint"] as const;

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

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="about">
      <div className={cn(INNER, "grid grid-cols-1 gap-16 md:gap-24")}>
        {/* Story + stats */}
        <div className="grid gap-4 md:gap-5">
          <div className={cn(CARD, "p-7 sm:p-10 md:p-14")}>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
              <Eyebrow>{t("landing.about.storyEyebrow")}</Eyebrow>
              <h2 className={TITLE}>{t("landing.about.storyTitle")}</h2>
            </div>
            <div className="mx-auto mt-6 max-w-3xl space-y-4 text-center text-base leading-relaxed text-gray-600 text-pretty md:mt-8 md:text-lg">
              <p>{t("landing.about.storyPara1")}</p>
              <p>{t("landing.about.storyPara2")}</p>
              <p>{t("landing.about.storyPara3")}</p>
            </div>
          </div>

          {/* Stats: a row on sm+, stacked rows on phones (no overflow at 375px) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 md:gap-5">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={cn(
                  "dots flex min-w-0 items-center gap-4 rounded-[28px] px-6 py-5 sm:flex-col sm:justify-center sm:gap-2 sm:px-4 sm:py-8 sm:text-center",
                  PASTEL[STAT_TONES[i % STAT_TONES.length]],
                )}
              >
                <p className="w-24 shrink-0 text-4xl font-black leading-none tracking-tight text-ink tabular-nums sm:w-auto md:text-5xl lg:text-6xl">
                  {s.value}
                </p>
                <p className="min-w-0 text-sm font-semibold leading-snug md:text-base">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <AppSection />

        {/* Conditions */}
        <div className={cn(SHEET, "px-5 py-10 sm:px-8 md:p-14")}>
          <SectionHeading title={t("landing.about.conditionsTitle")} />
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-5 md:gap-5">
            {conditions.map((c, i) => {
              const tone = PASTEL[TILE_TONES[i % TILE_TONES.length]];

              return (
                <li
                  key={c}
                  className={cn(
                    tone,
                    "flex h-full flex-col overflow-hidden rounded-[28px]",
                    CARD_HOVER,
                  )}
                >
                  <div className="m-1.5 overflow-hidden rounded-[22px] bg-white">
                    <img
                      alt=""
                      aria-hidden="true"
                      className="aspect-square w-full object-contain"
                      decoding="async"
                      loading="lazy"
                      src={`/whom_we_help/${i + 1}.png`}
                    />
                  </div>
                  <div className="flex flex-1 items-center justify-center p-3 sm:p-4">
                    <p className="text-center text-sm font-bold leading-snug sm:text-base md:text-lg">
                      {c}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mx-auto mt-8 max-w-2xl text-center text-base leading-relaxed text-gray-600 md:mt-10 md:text-lg">
            {t("landing.about.conditionsClosing")}
          </p>
        </div>

        {/* Mission */}
        <div className="dots flex flex-col items-center gap-6 rounded-[32px] bg-pastel-cyan px-6 py-10 text-center text-deep-cyan md:flex-row md:gap-12 md:rounded-[48px] md:p-14 md:text-left">
          <Dolphin className="w-40 shrink-0 motion-safe:animate-bob md:w-64" />
          <p className="whitespace-pre-line text-lg font-semibold leading-relaxed text-pretty md:text-2xl">
            {t("landing.about.missionText")}
          </p>
        </div>

        {/* Main directions */}
        <div>
          <SectionHeading
            eyebrow={t("landing.about.mainDirectionsEyebrow")}
            subtitle={t("landing.about.mainDirectionsSubtitle")}
            title={t("landing.about.mainDirectionsTitle")}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            {mainDirections.map((d, i) => {
              const meta = MAIN_DIRECTIONS_META[i];

              if (!meta) return null;

              return (
                <div
                  key={d.value}
                  className={cn(
                    "dots group relative flex flex-col gap-5 overflow-hidden rounded-[28px] p-6 sm:flex-row sm:items-center sm:gap-6 md:p-8",
                    PASTEL[meta.tone],
                    CARD_HOVER,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-white/35 blur-2xl"
                  />
                  <span className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-[26px] bg-white shadow-[0_10px_24px_rgba(16,42,30,0.08)] transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105 motion-reduce:transition-none md:h-28 md:w-28">
                    <img
                      alt=""
                      aria-hidden="true"
                      className="h-16 w-16 object-contain md:h-20 md:w-20"
                      decoding="async"
                      loading="lazy"
                      src={meta.icon}
                    />
                  </span>
                  <div className="relative">
                    <h3 className="text-xl font-extrabold leading-snug text-ink md:text-2xl">
                      {d.value}
                    </h3>
                    <p className="mt-2 text-[15px] font-medium leading-relaxed md:text-base">
                      {d.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Services */}
        <div>
          <h2 className={cn(SUBHEADING, "mb-8 text-center md:mb-10")}>
            {t("landing.about.servicesTitle")}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {services.map((s, i) => {
              const tone = PASTEL[TILE_TONES[i % TILE_TONES.length]];

              return (
                <li
                  key={s}
                  className={cn(
                    tone,
                    "flex flex-col items-center gap-4 rounded-[28px] p-5 text-center",
                    CARD_HOVER,
                  )}
                >
                  <span className="flex h-24 w-24 items-center justify-center rounded-[26px] bg-white md:h-28 md:w-28">
                    <img
                      alt=""
                      aria-hidden="true"
                      className="h-16 w-16 object-contain md:h-20 md:w-20"
                      decoding="async"
                      loading="lazy"
                      src={`/illustrations/directions/${i + 1}.svg`}
                    />
                  </span>
                  <p className="text-sm font-bold leading-snug md:text-base">
                    {s}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Closing */}
        <p className="mx-auto max-w-3xl text-center text-xl font-extrabold leading-snug text-ink text-balance md:text-3xl">
          {t("landing.about.closingTag")}
        </p>
      </div>
    </section>
  );
}
