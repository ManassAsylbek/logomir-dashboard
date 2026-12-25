import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import {
  CARD_HOVER,
  INNER,
  SECTION,
  SHEET,
  SUBTITLE,
  SectionHeading,
  TITLE,
  btn,
} from "./landingUi";

import { PASTEL } from "@/shared/ui/brand";

export const steps = [
  {
    num: "01",
    tone: "pink",
    img: "/how_is_work/1.png",
    key: "step1",
  },
  {
    num: "02",
    tone: "peri",
    img: "/how_is_work/2.png",
    key: "step2",
  },
  {
    num: "03",
    tone: "yellow",
    img: "/how_is_work/3.png",
    key: "step3",
  },
  {
    num: "04",
    tone: "mint",
    img: "/how_is_work/4.png",
    key: "step4",
  },
] as const;

export function HowItWorksSection({
  onOpenModal,
}: {
  onOpenModal: () => void;
}) {
  const { t } = useTranslation();

  return (
    <section className={cn(SECTION, SHEET, "scroll-mt-24")} id="how">
      <div className={cn(INNER, "grid grid-cols-1 gap-16 md:gap-24")}>
        <div>
          <SectionHeading
            eyebrow={t("landing.howItWorks.eyebrow", "4 простых шага")}
            title={t("landing.howItWorks.title")}
          />
          <ol className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
            {steps.map((item) => (
              <li
                key={item.num}
                className={cn(
                  PASTEL[item.tone],
                  "flex flex-col overflow-hidden rounded-[28px]",
                  CARD_HOVER,
                )}
              >
                <span
                  aria-hidden="true"
                  className="px-4 py-3 text-3xl font-black leading-none tabular-nums md:px-5 md:py-4 md:text-4xl"
                >
                  {Number(item.num)}
                </span>
                <div className="mx-1.5 aspect-square overflow-hidden rounded-[22px] bg-white">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover"
                    decoding="async"
                    loading="lazy"
                    src={item.img}
                  />
                </div>
                <p className="flex flex-1 items-start p-4 text-base font-bold leading-snug text-ink md:p-5 md:text-lg">
                  {t(`landing.howItWorks.${item.key}`)}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Consultation CTA */}
        <div className="flex flex-col items-center gap-10 md:flex-row md:gap-8">
          <div className="flex w-full flex-1 flex-col items-center gap-5 text-center md:items-start md:text-left">
            <h2 className={TITLE}>{t("landing.howItWorks.consultTitle")}</h2>
            <p className={cn(SUBTITLE, "max-w-md")}>
              {t("landing.howItWorks.consultDesc")}
            </p>
            <button
              className={btn("primary", "lg", "mt-2 pr-5 md:pr-6")}
              type="button"
              onClick={onOpenModal}
            >
              {t("landing.howItWorks.consultBtn")}
              <img
                alt=""
                aria-hidden="true"
                className="h-9 w-9 object-contain md:h-10 md:w-10"
                decoding="async"
                loading="lazy"
                src="/how_is_work/dolphin-icon.webp"
              />
            </button>
          </div>
          <div className="flex flex-1 justify-center">
            <img
              alt="Запись на консультацию"
              className="w-full max-w-lg object-contain"
              decoding="async"
              loading="lazy"
              src="/how_is_work/consultation-dolphin.webp"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
