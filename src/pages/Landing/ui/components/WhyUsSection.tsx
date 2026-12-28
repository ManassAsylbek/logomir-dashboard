import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import {
  CARD_HOVER,
  ICON_TILE,
  INNER,
  SECTION,
  SectionHeading,
} from "./landingUi";

import { PASTEL } from "@/shared/ui/brand";

const REASONS = [
  {
    icon: "/illustrations/why-us/plan.svg",
    tone: "pink",
    titleKey: "reason1Title",
    descKey: "reason1Desc",
  },
  {
    icon: "/illustrations/why-us/play.svg",
    tone: "yellow",
    titleKey: "reason2Title",
    descKey: "reason2Desc",
  },
  {
    icon: "/illustrations/why-us/team.svg",
    tone: "sky",
    titleKey: "reason3Title",
    descKey: "reason3Desc",
  },
  {
    icon: "/illustrations/why-us/family.svg",
    tone: "mint",
    titleKey: "reason4Title",
    descKey: "reason4Desc",
  },
] as const;

export function WhyUsSection() {
  const { t } = useTranslation();

  return (
    <section className={cn(SECTION, "scroll-mt-24")} id="why">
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
                "dots flex flex-col gap-4 rounded-[28px] p-6 sm:flex-row sm:gap-5 md:p-8",
                PASTEL[item.tone],
                CARD_HOVER,
              )}
            >
              <span
                className={cn(
                  ICON_TILE,
                  "h-16 w-16 bg-white md:h-[72px] md:w-[72px]",
                )}
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-10 w-10 object-contain md:h-12 md:w-12"
                  decoding="async"
                  loading="lazy"
                  src={item.icon}
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-xl font-extrabold leading-snug text-ink md:text-2xl">
                  {t(`landing.whyUs.${item.titleKey}`)}
                </h3>
                <p className="mt-2 text-[15px] font-medium leading-relaxed md:text-base">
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
