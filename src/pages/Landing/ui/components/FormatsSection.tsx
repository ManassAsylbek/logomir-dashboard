import { cn } from "@heroui/theme";
import { Clock } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SECTION, SectionHeading, TITLE, btn } from "./landingUi";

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
    stage:
      "bg-[radial-gradient(circle_at_50%_38%,#c4f0d8_0%,#e9faf0_52%,#ffffff_100%)]",
    glow: "bg-[#3cb96a]/30",
    hover: "hover:ring-[#3cb96a]/30 hover:shadow-[#3cb96a]/15",
  },
  {
    icon: "/format/2.png",
    labelKey: "format2Label",
    descKey: "format2Desc",
    img: "h-[3.75rem] w-[3.75rem] md:h-[4.75rem] md:w-[4.75rem]",
    stage:
      "bg-[radial-gradient(circle_at_50%_38%,#fdeabd_0%,#fdf7e6_52%,#ffffff_100%)]",
    glow: "bg-amber-400/30",
    hover: "hover:ring-amber-400/30 hover:shadow-amber-400/15",
  },
  {
    icon: "/format/3.png",
    labelKey: "format3Label",
    descKey: "format3Desc",
    img: "h-[4.5rem] w-[4.5rem] md:h-[5.5rem] md:w-[5.5rem]",
    stage:
      "bg-[radial-gradient(circle_at_50%_38%,#d7e6fd_0%,#ecf3fe_52%,#ffffff_100%)]",
    glow: "bg-blue-400/30",
    hover: "hover:ring-blue-400/30 hover:shadow-blue-400/15",
  },
  {
    icon: "/format/4.png",
    labelKey: "format4Label",
    descKey: "format4Desc",
    img: "h-14 w-14 md:h-[4.5rem] md:w-[4.5rem]",
    stage:
      "bg-[radial-gradient(circle_at_50%_38%,#f6d9ec_0%,#fceef6_52%,#ffffff_100%)]",
    glow: "bg-pink-400/30",
    hover: "hover:ring-pink-400/30 hover:shadow-pink-400/15",
  },
];

export function FormatsSection({
  onOpenModal,
  onOpenTariff,
}: FormatsSectionProps) {
  const { t } = useTranslation();

  return (
    <section
      className={cn(
        SECTION,
        "scroll-mt-24 rounded-t-[32px] bg-gradient-to-b from-[#CFF2E8] via-white via-50% to-[#FFFDF8] pb-0 md:rounded-t-[48px] md:pb-0",
      )}
      id="formats"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow={t("landing.nav.tariffs")}
          title={t("landing.formats.title")}
        />
        <div className="grid grid-cols-2 auto-rows-fr gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
          {FORMATS.map((item, i) => {
            const base = `landing.formats.format${i + 1}`;

            return (
              <button
                key={item.labelKey}
                className={`group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white text-left cursor-pointer shadow-card ring-1 ring-black/5 transition-[transform,box-shadow] duration-300 hover:shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] focus-visible:ring-offset-2 motion-safe:hover:-translate-y-1 motion-reduce:transition-none ${item.hover}`}
                type="button"
                onClick={() => onOpenTariff(i + 1)}
              >
                {/* Illustration stage */}
                <span
                  className={`relative block overflow-hidden px-4 pt-6 pb-5 md:pt-8 md:pb-7 ${item.stage}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 left-1/2 h-32 w-32 md:h-40 md:w-40 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-2xl transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none ${item.glow}`}
                  />
                  <span className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-white shadow-[0_12px_26px_rgba(16,42,30,0.10)] ring-1 ring-black/5 transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105 motion-reduce:transition-none md:h-28 md:w-28">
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
                <span className="flex flex-1 flex-col px-4 pb-4 sm:px-5 sm:pb-5 md:px-6 md:pb-6">
                  <span className="inline-flex items-center gap-1 self-start rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600 md:text-xs">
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
                  <span className="mt-1.5 block text-xs leading-snug text-gray-500 md:text-sm">
                    {t(`landing.formats.${item.descKey}`)}
                  </span>
                  <span className="mt-auto block pt-4">
                    <span className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-lg font-bold leading-none text-ink tabular-nums md:text-xl">
                        {t(`${base}Price`)}
                      </span>
                      <span className="text-xs text-gray-500">
                        / {t("landing.formats.planSingleNote")}
                      </span>
                    </span>
                    {/* Visible CTA — the whole card is the button */}
                    <span className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#f0fdf4] text-sm font-semibold text-[#15803d] ring-1 ring-inset ring-[#15803d]/20 transition-colors duration-200 group-hover:bg-[#15803d] group-hover:text-white group-hover:ring-[#15803d] motion-reduce:transition-none">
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

      {/* Closing CTA */}
      <div className="mx-auto mt-20 max-w-4xl text-center md:mt-32">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#CFF2E8] shadow-card ring-1 ring-black/5 md:h-24 md:w-24">
          <img
            alt="Logomir"
            className="h-16 w-auto md:h-20"
            decoding="async"
            loading="lazy"
            src="/logo-dolphin.png"
          />
        </div>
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
        <div className="mt-8 flex justify-center md:mt-10">
          <img
            alt="Запись на консультацию"
            className="w-full max-w-5xl object-contain"
            decoding="async"
            loading="lazy"
            src="/format/online.webp"
          />
        </div>
      </div>
    </section>
  );
}
