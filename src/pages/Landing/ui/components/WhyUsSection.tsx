import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading } from "../ocean/Ocean";
import { ShellCard } from "../ocean/SeaCards";

import { INNER, SECTION } from "./landingUi";

const REASONS = [
  {
    icon: "/illustrations/why-us/plan.svg",
    tone: "pink",
    tilt: -2,
    titleKey: "reason1Title",
    descKey: "reason1Desc",
  },
  {
    icon: "/illustrations/why-us/play.svg",
    tone: "yellow",
    tilt: 1.5,
    titleKey: "reason2Title",
    descKey: "reason2Desc",
  },
  {
    icon: "/illustrations/why-us/team.svg",
    tone: "sky",
    tilt: -1,
    titleKey: "reason3Title",
    descKey: "reason3Desc",
  },
  {
    icon: "/illustrations/why-us/family.svg",
    tone: "mint",
    tilt: 2,
    titleKey: "reason4Title",
    descKey: "reason4Desc",
  },
] as const;

/** Four scallop shells, each with a pearl. */
export function WhyUsSection() {
  const { t } = useTranslation();

  return (
    <section className={cn(SECTION, "scroll-mt-24 pt-20 md:pt-28")} id="why">
      <div className={INNER}>
        <SeaHeading
          eyebrow={t("landing.nav.whyUs")}
          subtitle={t("landing.whyUs.subtitle")}
          title={t("landing.whyUs.title")}
        />
        <ul className="grid grid-cols-1 gap-x-5 gap-y-16 pt-12 sm:grid-cols-2 lg:grid-cols-4 lg:pb-10">
          {REASONS.map((item, i) => (
            <Reveal
              key={item.titleKey}
              as="li"
              className={cn(i % 2 === 1 && "lg:translate-y-10")}
              delay={i * 0.08}
            >
              <ShellCard
                icon={item.icon}
                index={i}
                tilt={item.tilt}
                tone={item.tone}
              >
                <h3 className="text-xl leading-tight text-ink text-balance">
                  {t(`landing.whyUs.${item.titleKey}`)}
                </h3>
                <p className="mt-2 text-[15px] font-medium leading-snug text-ink-soft text-pretty">
                  {t(`landing.whyUs.${item.descKey}`)}
                </p>
              </ShellCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
