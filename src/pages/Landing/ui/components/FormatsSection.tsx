import { cn } from "@heroui/theme";
import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Band, SECTION, SectionHeading, TITLE, btn } from "./landingUi";

import { PASTEL } from "@/shared/ui/brand";

interface FormatsSectionProps {
  onOpenModal: () => void;
  onOpenTariff: (tariffNumber: number) => void;
}

// `img` sizes differ per icon: the source PNGs have unequal ink boxes inside
// their 64×64 frame (48×53, 60×54, 49×48, 64×62), so a single size would make
// the last illustration read ~30% larger than the third.
const FORMATS = [
  {
    icon: "/format/1.png",
    labelKey: "format1Label",
    descKey: "format1Desc",
    img: "h-[4.25rem] w-[4.25rem] md:h-[5.25rem] md:w-[5.25rem]",
    tone: "mint",
  },
  {
    icon: "/format/2.png",
    labelKey: "format2Label",
    descKey: "format2Desc",
    img: "h-[3.75rem] w-[3.75rem] md:h-[4.75rem] md:w-[4.75rem]",
    tone: "yellow",
  },
  {
    icon: "/format/3.png",
    labelKey: "format3Label",
    descKey: "format3Desc",
    img: "h-[4.5rem] w-[4.5rem] md:h-[5.5rem] md:w-[5.5rem]",
    tone: "peri",
  },
  {
    icon: "/format/4.png",
    labelKey: "format4Label",
    descKey: "format4Desc",
    img: "h-14 w-14 md:h-[4.5rem] md:w-[4.5rem]",
    tone: "pink",
  },
] as const;

export function FormatsSection({
  onOpenModal,
  onOpenTariff,
}: FormatsSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={cn(SECTION, "scroll-mt-20 pb-0 md:pb-0")} id="formats">
      <Band className="mx-auto max-w-5xl py-16 md:py-24" tone="sky">
        <SectionHeading
          eyebrow={t("landing.nav.tariffs")}
          title={t("landing.formats.title")}
          tone="band"
        />
        <div className="grid grid-cols-2 auto-rows-fr gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
          {FORMATS.map((item, i) => {
            const base = `landing.formats.format${i + 1}`;

            return (
              <button
                key={item.labelKey}
                className="group relative flex h-full cursor-pointer flex-col rounded-[28px] bg-white p-1.5 text-left transition-[transform,box-shadow] duration-300 outline-none hover:shadow-card-hover focus-visible:ring-4 focus-visible:ring-brand-500 motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
                type="button"
                onClick={() => onOpenTariff(i + 1)}
              >
                {/* Illustration stage */}
                <span
                  className={cn(
                    "dots block rounded-[22px] px-4 py-5 md:py-7",
                    PASTEL[item.tone],
                  )}
                >
                  <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-white transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105 motion-reduce:transition-none md:h-28 md:w-28">
                    <img
                      alt=""
                      aria-hidden="true"
                      className={`${item.img} object-contain`}
                      decoding="async"
                      loading="lazy"
                      src={item.icon}
                    />
                  </span>
                </span>

                {/* Copy */}
                <span className="flex flex-1 flex-col px-2.5 pb-2.5 pt-3.5 sm:px-3.5 sm:pb-3.5 md:px-4 md:pb-4">
                  <span className="inline-flex items-center gap-1 self-start rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-gray-600 md:text-xs">
                    <Clock
                      aria-hidden="true"
                      className="h-3 w-3 md:h-3.5 md:w-3.5"
                    />
                    {t(`${base}Time`)}
                  </span>
                  {/* spans only: headings are not allowed inside <button> */}
                  <span className="mt-2.5 block text-base font-bold leading-snug text-ink text-balance md:text-lg">
                    {t(`landing.formats.${item.labelKey}`)}
                  </span>
                  <span className="mt-1.5 block text-xs leading-snug text-gray-600 md:text-sm">
                    {t(`landing.formats.${item.descKey}`)}
                  </span>
                  <span className="mt-auto block pt-4">
                    <span className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-xl font-extrabold leading-none text-ink tabular-nums md:text-2xl">
                        {t(`${base}Price`)}
                      </span>
                      <span className="text-xs text-gray-500">
                        / {t("landing.formats.planTrialNote")}
                      </span>
                    </span>
                    {/* Visible CTA — the whole card is the button */}
                    <span className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-[14px] bg-brand-500 text-sm font-bold text-white shadow-key-sm transition-colors duration-200 group-hover:bg-brand-600 motion-reduce:transition-none">
                      {t("landing.formats.detailsBtn")}
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.25}
                        viewBox="0 0 24 24"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Band>

      {/* Closing CTA */}
      <div className="mx-auto max-w-4xl pt-14 text-center md:pt-20">
        <h2 className={cn(TITLE, "mx-auto max-w-3xl")}>
          {t("landing.formats.ctaTitle")}
        </h2>
        <button
          className={btn("primary", "lg", "mt-8 md:mt-10")}
          type="button"
          onClick={onOpenModal}
        >
          {t("landing.formats.ctaBtn")}
        </button>
        <div className="flex justify-center">
          <img
            alt="Запись на консультацию"
            className="w-full max-w-3xl object-contain"
            decoding="async"
            loading="lazy"
            src="/format/online.webp"
          />
        </div>
      </div>
    </section>
  );
}
