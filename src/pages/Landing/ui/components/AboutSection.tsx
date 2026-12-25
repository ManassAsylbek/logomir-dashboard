import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { AppSection } from "./AppSection";
import {
  CARD,
  CARD_HOVER,
  Eyebrow,
  ICON_TILE,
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
  {
    tone: "cyan",
    icon: (
      <>
        <rect height="12.5" rx="4" width="17" x="3.5" y="4" />
        <path d="M8.5 16.5v3.2l3.6-3.2" />
        <path d="M8.5 8.6v3.3M12 7.4v5.7M15.5 8.6v3.3" />
      </>
    ),
  },
  {
    tone: "blue",
    icon: (
      <>
        <circle cx="7.6" cy="7.6" r="3.3" />
        <rect height="6.6" rx="1.6" width="6.6" x="13.1" y="4.3" />
        <path d="M7.6 13.2 11 19.7H4.2z" />
        <path d="m16.4 13.2 3.3 3.3-3.3 3.3-3.3-3.3z" />
      </>
    ),
  },
  {
    tone: "peri",
    icon: (
      <>
        <path d="M3.6 20.4h4.3v-4.3h4.3v-4.3h4.3" />
        <path d="M17.8 3.8c.45 2.4 1.15 3.15 3.6 3.6-2.45.45-3.15 1.15-3.6 3.6-.45-2.4-1.15-3.15-3.6-3.6 2.45-.45 3.15-1.15 3.6-3.6Z" />
      </>
    ),
  },
  {
    tone: "yellow",
    icon: (
      <>
        <path d="M8.5 7.5V6.2a3.5 3.5 0 0 1 7 0v1.3" />
        <rect height="13" rx="4" width="15" x="4.5" y="7.5" />
        <path d="M4.6 12.6h14.8" />
        <path d="M9.4 20.5v-4.4c0-.7.6-1.3 1.3-1.3h2.6c.7 0 1.3.6 1.3 1.3v4.4" />
      </>
    ),
  },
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
                    "dots flex flex-col rounded-[28px] p-7 md:p-9",
                    PASTEL[meta.tone],
                    CARD_HOVER,
                  )}
                >
                  <div
                    className={cn(
                      ICON_TILE,
                      "h-16 w-16 bg-white md:h-[72px] md:w-[72px]",
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      className="h-9 w-9 md:h-10 md:w-10"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      viewBox="0 0 24 24"
                    >
                      {meta.icon}
                    </svg>
                  </div>
                  <h3 className="mt-5 text-xl font-extrabold leading-snug text-ink md:text-2xl">
                    {d.value}
                  </h3>
                  <p className="mt-2 text-[15px] font-medium leading-relaxed md:text-base">
                    {d.label}
                  </p>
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
