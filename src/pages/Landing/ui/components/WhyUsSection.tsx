import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import {
  CARD_HOVER,
  ICON_TILE,
  INNER,
  SECTION,
  SHEET,
  SectionHeading,
} from "./landingUi";

const REASONS = [
  {
    icon: "/illustrations/why-us/plan.svg",
    tile: "bg-pink-50",
    titleKey: "reason1Title",
    descKey: "reason1Desc",
  },
  {
    icon: "/illustrations/why-us/play.svg",
    tile: "bg-yellow-50",
    titleKey: "reason2Title",
    descKey: "reason2Desc",
  },
  {
    icon: "/illustrations/why-us/team.svg",
    tile: "bg-blue-50",
    titleKey: "reason3Title",
    descKey: "reason3Desc",
  },
  {
    icon: "/illustrations/why-us/family.svg",
    tile: "bg-green-50",
    titleKey: "reason4Title",
    descKey: "reason4Desc",
  },
];

export function WhyUsSection() {
  const { t } = useTranslation();

  return (
    // The white sheet overlaps the bottom of the hero (-mt-8).
    <section className={cn(SECTION, SHEET, "z-10 -mt-8 scroll-mt-24")} id="why">
      <div className={INNER}>
        <SectionHeading
          eyebrow={t("landing.nav.whyUs")}
          subtitle={t("landing.whyUs.subtitle")}
          title={t("landing.whyUs.title")}
        />
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {REASONS.map((item) => (
            <li
              key={item.titleKey}
              className={cn(
                "flex flex-col gap-4 rounded-3xl bg-gray-50 p-6 ring-1 ring-black/5 sm:flex-row sm:gap-5 md:p-8",
                CARD_HOVER,
                "hover:bg-white",
              )}
            >
              <span
                className={cn(
                  ICON_TILE,
                  "h-14 w-14 md:h-16 md:w-16",
                  item.tile,
                )}
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-10 w-10 object-contain md:h-11 md:w-11"
                  decoding="async"
                  loading="lazy"
                  src={item.icon}
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-bold leading-snug text-[#15803d] md:text-xl">
                  {t(`landing.whyUs.${item.titleKey}`)}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-gray-500 md:text-base">
                  {t(`landing.whyUs.${item.descKey}`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
