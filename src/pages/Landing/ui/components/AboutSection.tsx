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

// Each card: an illustration on a tinted stage, then the copy.
const MAIN_DIRECTIONS_META = [
  {
    icon: "/illustrations/specialists/speech.svg",
    stage:
      "bg-[radial-gradient(circle_at_50%_45%,#c4f0d8_0%,#e9faf0_55%,#f6fdf9_100%)]",
    glow: "bg-[#3cb96a]/30",
    hover: "hover:ring-[#3cb96a]/30 hover:shadow-[#3cb96a]/15",
    bar: "from-[#22bb79] to-[#3cb96a]",
  },
  {
    icon: "/illustrations/specialists/thinking.svg",
    stage:
      "bg-[radial-gradient(circle_at_50%_45%,#d7e6fd_0%,#ecf3fe_55%,#f7faff_100%)]",
    glow: "bg-blue-400/30",
    hover: "hover:ring-blue-400/30 hover:shadow-blue-400/15",
    bar: "from-blue-400 to-blue-600",
  },
  {
    icon: "/illustrations/specialists/aba.svg",
    stage:
      "bg-[radial-gradient(circle_at_50%_45%,#e7dcfd_0%,#f4effe_55%,#faf7ff_100%)]",
    glow: "bg-purple-400/30",
    hover: "hover:ring-purple-400/30 hover:shadow-purple-400/15",
    bar: "from-purple-400 to-purple-600",
  },
  {
    icon: "/illustrations/specialists/school.svg",
    stage:
      "bg-[radial-gradient(circle_at_50%_45%,#fdeabd_0%,#fdf7e6_55%,#fffcf3_100%)]",
    glow: "bg-amber-400/30",
    hover: "hover:ring-amber-400/30 hover:shadow-amber-400/15",
    bar: "from-amber-400 to-amber-600",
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
                  className={`${CARD} ${CARD_HOVER} group relative flex flex-col overflow-hidden sm:flex-row ${meta.hover}`}
                >
                  {/* Illustration stage */}
                  <div
                    className={`relative flex shrink-0 items-center justify-center overflow-hidden px-6 py-7 sm:w-40 md:w-44 ${meta.stage}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 left-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-2xl transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none ${meta.glow}`}
                    />
                    <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-[0_12px_26px_rgba(16,42,30,0.10)] ring-1 ring-black/5 transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105 motion-reduce:transition-none md:h-24 md:w-24 md:rounded-[28px]">
                      <img
                        alt=""
                        aria-hidden="true"
                        className="h-14 w-14 object-contain md:h-16 md:w-16"
                        decoding="async"
                        loading="lazy"
                        src={meta.icon}
                      />
                    </span>
                  </div>

                  {/* Copy */}
                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <h3 className="text-xl font-bold leading-snug text-ink md:text-2xl">
                      {d.value}
                    </h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-gray-500 md:text-base">
                      {d.label}
                    </p>
                    <div
                      className={`mt-5 h-1.5 w-10 rounded-full bg-gradient-to-r transition-all duration-300 group-hover:w-20 motion-reduce:transition-none ${meta.bar}`}
                    />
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
