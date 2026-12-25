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

const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const splitStat = (line: string) => {
  const [value, label = ""] = line.split("|");

  return { value: value.trim(), label: label.trim() };
};

const TILE_BGS = [
  "bg-pink-50",
  "bg-yellow-50",
  "bg-blue-50",
  "bg-purple-50",
  "bg-green-50",
];

const MAIN_DIRECTIONS_META = [
  {
    tile: "bg-green-50",
    accent: "text-[#178f57]",
    glow: "bg-[#3cb96a]/20",
    hover: "hover:ring-[#3cb96a]/30 hover:shadow-[#3cb96a]/15",
    bar: "from-[#22bb79] to-[#3cb96a]",
    icon: (
      <>
        <rect height="12.5" rx="4" width="17" x="3.5" y="4" />
        <path d="M8.5 16.5v3.2l3.6-3.2" />
        <path d="M8.5 8.6v3.3M12 7.4v5.7M15.5 8.6v3.3" />
      </>
    ),
  },
  {
    tile: "bg-blue-50",
    accent: "text-blue-600",
    glow: "bg-blue-400/20",
    hover: "hover:ring-blue-400/30 hover:shadow-blue-400/15",
    bar: "from-blue-400 to-blue-600",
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
    tile: "bg-purple-50",
    accent: "text-purple-600",
    glow: "bg-purple-400/20",
    hover: "hover:ring-purple-400/30 hover:shadow-purple-400/15",
    bar: "from-purple-400 to-purple-600",
    icon: (
      <>
        <path d="M3.6 20.4h4.3v-4.3h4.3v-4.3h4.3" />
        <path d="M17.8 3.8c.45 2.4 1.15 3.15 3.6 3.6-2.45.45-3.15 1.15-3.6 3.6-.45-2.4-1.15-3.15-3.6-3.6 2.45-.45 3.15-1.15 3.6-3.6Z" />
      </>
    ),
  },
  {
    tile: "bg-yellow-50",
    accent: "text-amber-700",
    glow: "bg-amber-400/20",
    hover: "hover:ring-amber-400/30 hover:shadow-amber-400/15",
    bar: "from-amber-400 to-amber-600",
    icon: (
      <>
        <path d="M8.5 7.5V6.2a3.5 3.5 0 0 1 7 0v1.3" />
        <rect height="13" rx="4" width="15" x="4.5" y="7.5" />
        <path d="M4.6 12.6h14.8" />
        <path d="M9.4 20.5v-4.4c0-.7.6-1.3 1.3-1.3h2.6c.7 0 1.3.6 1.3 1.3v4.4" />
      </>
    ),
  },
];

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
      <div className={cn(INNER, "grid gap-16 md:gap-24")}>
        {/* Story + stats */}
        <div className="grid gap-4 md:gap-5">
          <div className={cn(CARD, "p-7 sm:p-10 md:p-14")}>
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
              <Eyebrow>{t("landing.about.storyEyebrow")}</Eyebrow>
              <h2 className={TITLE}>{t("landing.about.storyTitle")}</h2>
            </div>
            <div className="mx-auto mt-6 max-w-3xl space-y-4 text-center text-base leading-relaxed text-gray-500 text-pretty md:mt-8 md:text-lg">
              <p>{t("landing.about.storyPara1")}</p>
              <p>{t("landing.about.storyPara2")}</p>
              <p>{t("landing.about.storyPara3")}</p>
            </div>
          </div>

          {/* Stats: a row on sm+, stacked rows on phones (no overflow at 375px) */}
          <div
            className={cn(
              CARD,
              "grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0",
            )}
          >
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex min-w-0 items-center gap-4 px-6 py-5 sm:flex-col sm:justify-center sm:gap-2 sm:px-4 sm:py-8 sm:text-center"
              >
                <p className="w-24 shrink-0 text-4xl font-bold leading-none tracking-tight text-[#15803d] tabular-nums sm:w-auto md:text-5xl lg:text-6xl">
                  {s.value}
                </p>
                <p className="min-w-0 text-sm leading-snug text-gray-600 md:text-base">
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
              const bg = TILE_BGS[i % TILE_BGS.length];

              return (
                <li
                  key={c}
                  className={cn(
                    bg,
                    "flex h-full flex-col overflow-hidden rounded-3xl ring-1 ring-black/5",
                    CARD_HOVER,
                  )}
                >
                  <div className="bg-white/40">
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
                    <p className="text-center text-sm font-bold leading-snug text-gray-800 sm:text-base md:text-lg">
                      {c}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mx-auto mt-8 max-w-2xl text-center text-base italic leading-relaxed text-gray-500 md:mt-10 md:text-lg">
            {t("landing.about.conditionsClosing")}
          </p>
        </div>

        {/* Mission */}
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#d4efe3] via-white to-[#FEF9C3] px-6 py-12 text-center ring-1 ring-black/5 md:rounded-[48px] md:p-16">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-card ring-1 ring-black/5 md:h-20 md:w-20">
            <img
              alt="Logomir"
              className="h-12 w-12 object-contain md:h-16 md:w-16"
              decoding="async"
              loading="lazy"
              src="/logo-dolphin.png"
            />
          </div>
          <p className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed text-gray-600 text-pretty md:text-2xl">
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
                  // Plain concatenation: tailwind-merge would drop the custom
                  // hover shadow in favour of the tinted shadow colour.
                  className={`${CARD} ${CARD_HOVER} group relative flex flex-col overflow-hidden p-7 md:p-9 ${meta.hover}`}
                >
                  <div
                    className={`pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${meta.glow}`}
                  />
                  <div
                    className={cn(
                      ICON_TILE,
                      "relative h-14 w-14 transition-transform duration-300 motion-safe:group-hover:scale-105 motion-reduce:transition-none md:h-16 md:w-16",
                      meta.tile,
                      meta.accent,
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      className="h-8 w-8 md:h-9 md:w-9"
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
                  <h3 className="relative mt-5 text-xl font-bold leading-snug text-ink md:text-2xl">
                    {d.value}
                  </h3>
                  <p className="relative mt-2 flex-1 text-[15px] leading-relaxed text-gray-500 md:text-base">
                    {d.label}
                  </p>
                  <div
                    className={`relative mt-6 h-1.5 w-10 rounded-full bg-gradient-to-r transition-all duration-300 group-hover:w-20 motion-reduce:transition-none ${meta.bar}`}
                  />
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
              const bg = TILE_BGS[i % TILE_BGS.length];

              return (
                <li
                  key={s}
                  className={cn(
                    bg,
                    "flex flex-col items-center gap-3 rounded-3xl p-5 text-center ring-1 ring-black/5",
                    CARD_HOVER,
                  )}
                >
                  <img
                    alt=""
                    aria-hidden="true"
                    className="h-16 w-16 object-contain md:h-20 md:w-20"
                    decoding="async"
                    loading="lazy"
                    src={`/illustrations/directions/${i + 1}.svg`}
                  />
                  <p className="text-sm font-bold leading-snug text-gray-800 md:text-base">
                    {s}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Closing */}
        <figure className="mx-auto max-w-3xl text-center">
          <div
            aria-hidden="true"
            className="select-none font-serif text-7xl leading-none text-[#3cb96a]/40 md:text-8xl"
          >
            «
          </div>
          <blockquote className="-mt-2 text-xl font-bold italic leading-snug text-gray-800 text-balance md:text-2xl">
            {t("landing.about.closingTag")}
          </blockquote>
          <div
            aria-hidden="true"
            className="mt-1 select-none font-serif text-7xl leading-none text-[#3cb96a]/40 md:text-8xl"
          >
            »
          </div>
        </figure>
      </div>
    </section>
  );
}
