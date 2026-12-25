import type { CSSProperties } from "react";

import { cn } from "@heroui/theme";
import { useTranslation } from "react-i18next";

import { Reveal, SeaHeading } from "../ocean/Ocean";

import { INNER, SECTION } from "./landingUi";

import { PASTEL_BG } from "@/shared/ui/brand";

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

/** Four cards that float on the water like little islands. */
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
              <div
                className="group relative h-full rounded-[32px] bg-white px-6 pb-7 pt-16 text-center shadow-[0_28px_50px_-26px_rgba(2,24,70,0.75)] transition-transform duration-500 ease-out [transform:rotate(var(--tilt))] hover:[transform:rotate(0deg)_translateY(-8px)] motion-reduce:transition-none"
                style={{ "--tilt": `${item.tilt}deg` } as CSSProperties}
              >
                <span
                  className="ocean-float absolute left-1/2 top-0 -ml-12 -mt-12 flex h-24 w-24 items-center justify-center rounded-full ring-[6px] ring-white"
                  style={
                    { "--t": `${6 + i}s`, "--delay": `${-i}s` } as CSSProperties
                  }
                >
                  <span
                    className={cn(
                      "absolute inset-0 rounded-full",
                      PASTEL_BG[item.tone],
                    )}
                  />
                  <span className="absolute left-3 top-3 h-6 w-4 rotate-[30deg] rounded-full bg-white/60" />
                  <img
                    alt=""
                    aria-hidden="true"
                    className="ocean-jelly relative h-14 w-14 object-contain transition-transform duration-500 motion-safe:group-hover:scale-110"
                    decoding="async"
                    loading="lazy"
                    src={item.icon}
                  />
                </span>
                <h3 className="text-xl font-extrabold leading-snug text-ink">
                  {t(`landing.whyUs.${item.titleKey}`)}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-gray-600">
                  {t(`landing.whyUs.${item.descKey}`)}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
