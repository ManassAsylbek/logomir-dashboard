import type { CSSProperties } from "react";

import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { Buoy, Reveal, SeaHeading } from "../ocean/Ocean";

import { CARD_HOVER, INNER, SECTION } from "./landingUi";

import { PASTEL } from "@/shared/ui/brand";

const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const lessonStepsMeta = [
  { tone: "peach", img: "diagnostics", key: "step1" },
  { tone: "mint", img: "plan", key: "step2" },
  { tone: "sky", img: "practice", key: "step3" },
  { tone: "peri", img: "feedback", key: "step4" },
] as const;

/** The dive route that links the buoys on wide screens. */
const Route = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute left-[10%] top-7 hidden h-16 w-[80%] lg:block"
    fill="none"
    preserveAspectRatio="none"
    viewBox="0 0 1000 60"
  >
    <path
      d="M0 30C125-6 250 66 375 30S625-6 750 30s250 36 250 0"
      stroke="#fff"
      strokeDasharray="2 14"
      strokeLinecap="round"
      strokeOpacity=".7"
      strokeWidth="4"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

export function HowLessonsGoSection() {
  const { t } = useTranslation();
  const founderBullets = splitLines(t("landing.about.founderBullets"));

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="lessons">
      <div className={cn(INNER, "grid grid-cols-1 gap-16 md:gap-24")}>
        <div>
          <SeaHeading
            eyebrow={t("landing.howLessonsGo.eyebrow", "Процесс")}
            subtitle={t("landing.howLessonsGo.subtitle")}
            title={t("landing.howLessonsGo.title")}
          />
          <ol className="relative grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            <Route />
            {lessonStepsMeta.map((item, i) => (
              <Reveal
                key={item.key}
                as="li"
                className="relative flex flex-col items-center"
                delay={i * 0.1}
              >
                <Buoy className="ocean-float relative z-10 -mb-7" n={i + 1} />
                <div
                  className={cn(
                    "group flex h-full w-full flex-col rounded-[30px] bg-white p-2 shadow-[0_26px_48px_-26px_rgba(2,24,70,0.85)]",
                    CARD_HOVER,
                  )}
                  style={{ "--t": "6s" } as CSSProperties}
                >
                  <div
                    className={cn(
                      "dots flex aspect-[4/3] items-center justify-center rounded-[24px] pt-5",
                      PASTEL[item.tone],
                    )}
                  >
                    <img
                      alt=""
                      aria-hidden="true"
                      className="ocean-jelly h-28 w-28 object-contain md:h-32 md:w-32"
                      decoding="async"
                      loading="lazy"
                      src={`/illustrations/lessons/${item.img}.svg`}
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 px-4 pb-4 pt-4 text-center">
                    <h3 className="text-lg font-extrabold leading-snug text-ink">
                      {t(`landing.howLessonsGo.${item.key}Title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-600">
                      {t(`landing.howLessonsGo.${item.key}Desc`)}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Founder */}
        <Reveal className="grid overflow-hidden rounded-[36px] bg-white shadow-[0_30px_60px_-30px_rgba(2,24,70,0.85)] md:grid-cols-[1.2fr_1fr] md:rounded-[44px]">
          <div className="relative order-2 flex flex-col p-6 sm:p-8 md:order-1 lg:p-12">
            <span className="self-start rounded-full bg-pastel-mint px-4 py-1.5 text-sm font-bold text-deep-mint">
              {t("landing.howLessonsGo.leaderBadge")}
            </span>
            <h3 className="mt-5 text-3xl font-black leading-none tracking-tight text-ink lg:text-[44px]">
              {t("landing.about.founderName")}
            </h3>
            <span className="mt-2 inline-block text-sm font-bold text-deep-sky lg:text-base">
              {t("landing.about.founderRole")}
            </span>
            <p className="mt-5 text-base font-medium leading-relaxed text-gray-700 lg:text-lg">
              {t("landing.about.founderIntro")}
            </p>
            <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {founderBullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm font-medium leading-snug text-gray-700 lg:text-[15px]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2E9E5B] text-[11px] font-black text-white">
                    ✓
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <blockquote className="relative mt-7 rounded-3xl bg-pastel-sky/40 px-5 py-4 text-sm font-semibold leading-relaxed text-deep-sky lg:text-base">
              <span
                aria-hidden="true"
                className="absolute -top-5 left-4 font-serif text-5xl leading-none text-[#FFC94D]"
              >
                “
              </span>
              {t("landing.about.founderClosing")}
            </blockquote>
          </div>

          <div className="relative order-1 min-h-[340px] md:order-2">
            <img
              alt={t("landing.about.founderName")}
              className="absolute inset-0 h-full w-full object-cover"
              decoding="async"
              loading="lazy"
              src="/lessons/specialist.webp"
            />
            {/* A wave edge where the photo meets the text */}
            <svg
              aria-hidden="true"
              className="absolute inset-y-0 -left-px hidden h-full w-10 md:block"
              fill="#fff"
              preserveAspectRatio="none"
              viewBox="0 0 40 400"
            >
              <path d="M0 0h18c16 33 16 67 0 100s-16 67 0 100 16 67 0 100-16 67 0 100H0Z" />
            </svg>
            <svg
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-px h-8 w-full md:hidden"
              fill="#fff"
              preserveAspectRatio="none"
              viewBox="0 0 400 32"
            >
              <path d="M0 32V14c33-16 67-16 100 0s67 16 100 0 67-16 100 0 67 16 100 0v18Z" />
            </svg>
            <div
              className="ocean-float absolute bottom-10 right-4 flex items-center gap-3 rounded-[22px] bg-white py-2.5 pl-3 pr-4 shadow-pop md:bottom-6"
              style={{ "--t": "7s" } as CSSProperties}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-pastel-yellow text-xl">
                ⭐
              </span>
              <span className="flex flex-col leading-tight">
                <span className="ocean-title text-xl leading-none text-ink lg:text-2xl">
                  {t("landing.howLessonsGo.expBadgeValue")}
                </span>
                <span className="mt-0.5 text-xs font-medium leading-tight text-gray-500 lg:text-sm">
                  {t("landing.howLessonsGo.expBadgeLabel")}
                </span>
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
