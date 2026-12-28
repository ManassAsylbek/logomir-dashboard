import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import {
  CARD,
  CARD_HOVER,
  Eyebrow,
  INNER,
  SECTION,
  SectionHeading,
} from "./landingUi";

import { PASTEL } from "@/shared/ui/brand";

const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const lessonStepsMeta = [
  { num: "01", tone: "peach", img: "/lessons/1.png", key: "step1" },
  { num: "02", tone: "mint", img: "/lessons/2.png", key: "step2" },
  { num: "03", tone: "sky", img: "/lessons/3.png", key: "step3" },
  { num: "04", tone: "peri", img: "/lessons/4.png", key: "step4" },
] as const;

export function HowLessonsGoSection() {
  const { t } = useTranslation();
  const founderBullets = splitLines(t("landing.about.founderBullets"));

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="lessons">
      <div className={cn(INNER, "grid grid-cols-1 gap-12 md:gap-16")}>
        <SectionHeading
          className="mb-0 md:mb-0"
          eyebrow={t("landing.howLessonsGo.eyebrow", "Процесс")}
          subtitle={t("landing.howLessonsGo.subtitle")}
          title={t("landing.howLessonsGo.title")}
        />
        <ol className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
          {lessonStepsMeta.map((item) => (
            <li
              key={item.num}
              className={cn(CARD, CARD_HOVER, "flex flex-col overflow-hidden")}
            >
              <div className="relative">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl text-lg font-extrabold tabular-nums md:left-4 md:top-4 md:h-11 md:w-11 md:rounded-2xl md:text-xl",
                    PASTEL[item.tone],
                  )}
                >
                  {Number(item.num)}
                </span>
                <div className="aspect-square w-full overflow-hidden bg-white">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover"
                    decoding="async"
                    loading="lazy"
                    src={item.img}
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-4 md:p-5">
                <h3 className="text-base font-bold leading-snug text-ink md:text-lg">
                  {t(`landing.howLessonsGo.${item.key}Title`)}
                </h3>
                <p className="text-sm leading-relaxed text-gray-600">
                  {t(`landing.howLessonsGo.${item.key}Desc`)}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* Founder / Leader block */}
        <div className="flex flex-col md:flex-row gap-2 rounded-[36px] p-2 bg-white shadow-card">
          <div className="dots relative overflow-hidden flex-1 md:flex-9/12 bg-pastel-mint text-deep-mint rounded-[28px] p-6 lg:p-10 flex flex-col">
            {/* Badge */}
            <Eyebrow className="self-start bg-white text-current">
              {t("landing.howLessonsGo.leaderBadge")}
            </Eyebrow>

            {/* Name + role */}
            <div className="mt-5">
              <div>
                <h3 className="text-3xl lg:text-4xl font-black tracking-tight text-ink leading-none">
                  {t("landing.about.founderName")}
                </h3>
                <span className="mt-2 inline-block text-sm lg:text-base font-bold">
                  {t("landing.about.founderRole")}
                </span>
              </div>
            </div>

            {/* Intro */}
            <p className="mt-5 text-base lg:text-lg font-semibold leading-relaxed">
              {t("landing.about.founderIntro")}
            </p>

            <ul className="mt-5 grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {founderBullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm font-medium lg:text-[15px] leading-snug"
                >
                  <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-white flex items-center justify-center text-[11px] font-black">
                    ✓
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {/* Closing quote */}
            <blockquote className="mt-6 bg-white/70 rounded-2xl px-4 py-3 text-sm font-medium lg:text-base leading-relaxed">
              {t("landing.about.founderClosing")}
            </blockquote>
          </div>
          <div className="relative flex-1 md:flex-7/12 rounded-[28px] overflow-hidden bg-gray-200 min-h-[320px]">
            <img
              alt={t("landing.about.founderName")}
              className="w-full h-full object-cover"
              decoding="async"
              loading="lazy"
              src={"/lessons/specialist.webp"}
            />
            {/* Floating experience badge */}
            <div className="absolute left-4 bottom-4 flex items-center gap-3 rounded-[22px] bg-white pl-3 pr-4 py-2.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-pastel-yellow text-deep-yellow">
                <svg
                  aria-hidden="true"
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    clipRule="evenodd"
                    d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                    fillRule="evenodd"
                  />
                </svg>
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-xl lg:text-2xl font-black text-ink leading-none">
                  {t("landing.howLessonsGo.expBadgeValue")}
                </span>
                <span className="mt-0.5 text-xs lg:text-sm font-medium text-gray-500 leading-tight">
                  {t("landing.howLessonsGo.expBadgeLabel")}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
