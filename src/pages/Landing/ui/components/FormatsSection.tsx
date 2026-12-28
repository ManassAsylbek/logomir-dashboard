import { cn } from "@heroui/theme";
import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading, Squiggle } from "../ocean/Ocean";

import { SECTION, btn } from "./landingUi";

import { Dolphin, PASTEL } from "@/shared/ui/brand";
import { Balloon } from "@/shared/ui/brand/Scenery";

interface FormatsSectionProps {
  onOpenModal: () => void;
  onOpenTariff: (tariffNumber: number) => void;
}

const FORMATS = [
  {
    icon: "/illustrations/formats/start.svg",
    labelKey: "format1Label",
    descKey: "format1Desc",
    tone: "mint",
  },
  {
    icon: "/illustrations/formats/step.svg",
    labelKey: "format2Label",
    descKey: "format2Desc",
    tone: "yellow",
  },
  {
    icon: "/illustrations/formats/breakthrough.svg",
    labelKey: "format3Label",
    descKey: "format3Desc",
    tone: "peri",
  },
  {
    icon: "/illustrations/formats/balance.svg",
    labelKey: "format4Label",
    descKey: "format4Desc",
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
      <div className="relative mx-auto max-w-5xl">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[10%] top-1/3 -z-10 h-2/3 bg-[radial-gradient(closest-side,rgb(111_208_255_/_0.22),transparent)]"
        />
        <SeaHeading
          eyebrow={t("landing.nav.tariffs")}
          title={t("landing.formats.title")}
        />
        <div className="grid grid-cols-2 auto-rows-fr gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
          {FORMATS.map((item, i) => {
            const base = `landing.formats.format${i + 1}`;

            return (
              <button
                key={item.labelKey}
                className="group relative flex h-full cursor-pointer flex-col rounded-[28px] bg-white p-1.5 text-left shadow-[0_26px_48px_-24px_rgba(2,16,50,0.95)] transition-[transform,box-shadow] duration-300 outline-none hover:shadow-[0_30px_60px_-20px_rgba(111,208,255,0.55)] focus-visible:ring-4 focus-visible:ring-white motion-safe:hover:-translate-y-2 motion-reduce:transition-none"
                type="button"
                onClick={() => onOpenTariff(i + 1)}
              >
                {/* Illustration stage */}
                <span
                  className={cn(
                    "dots ocean-scallop block rounded-t-[22px] px-4 pb-8 pt-5 md:pb-10 md:pt-7",
                    PASTEL[item.tone],
                  )}
                >
                  <span className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_34%_28%,#ffffff_45%,#efeaff_75%,#cfd9ff)] shadow-[0_10px_20px_-8px_rgba(2,24,70,0.4)] transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105 motion-reduce:transition-none md:h-28 md:w-28">
                    <img
                      alt=""
                      aria-hidden="true"
                      className="ocean-jelly h-16 w-16 object-contain md:h-[4.75rem] md:w-[4.75rem]"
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
                  <span className="ocean-title mt-2.5 block text-base leading-snug text-ink text-balance md:text-lg">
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
      </div>

      {/* Closing CTA: the dolphin waits near the sand */}
      <Reveal className="mx-auto max-w-4xl pt-24 text-center md:pt-32">
        <h2 className="mx-auto max-w-3xl text-[30px] font-black leading-[1.1] tracking-tight text-white text-balance md:text-5xl">
          {t("landing.formats.ctaTitle")}
        </h2>
        <Squiggle className="mx-auto mt-4" />
        <button
          className={btn("primary", "lg", "mt-8 md:mt-10")}
          type="button"
          onClick={onOpenModal}
        >
          {t("landing.formats.ctaBtn")}
        </button>
        <div aria-hidden="true" className="relative mx-auto mt-14 w-44 md:w-56">
          <span className="absolute inset-[5%] rounded-full bg-[#6fd0ff]/30 blur-3xl" />
          <div className="relative motion-safe:animate-bob">
            <Dolphin className="w-full" />
            <Balloon className="absolute left-[80%] top-[-27%] w-[36%] origin-bottom motion-safe:animate-sway" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
