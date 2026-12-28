import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

import { btn } from "./landingUi";

import { SeaScene } from "@/shared/ui/brand";

interface HeroSectionProps {
  /** Opens the booking wizard. */
  onBook: () => void;
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

export function HeroSection({ onBook }: HeroSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="relative isolate flex min-h-[max(50rem,100svh)] flex-col overflow-hidden md:min-h-[min(54rem,100svh)]">
      <SeaScene
        className="-z-10"
        cloudClassName="-right-8 top-[50%] md:right-[5%] md:top-[14%]"
        dolphinClassName="bottom-[11%] left-1/2 w-[min(58vw,15rem)] -translate-x-1/2 md:bottom-[9%] md:left-auto md:right-[7%] md:w-[min(34vw,27rem)] md:translate-x-0"
        smallCloudClassName="-left-8 top-[57%] md:left-[45%] md:top-[42%]"
        sunClassName="left-[8%] top-[53%] md:left-[53%] md:top-[17%]"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-5 pt-28 text-center sm:px-8 md:items-start md:justify-center md:px-16 md:pb-44 md:pt-24 md:text-left">
        <motion.h1
          {...fadeUp(0.1)}
          className="max-w-xl text-[34px] font-black leading-[1.08] tracking-tight text-ink text-balance md:max-w-[34rem] md:text-[52px] lg:text-[60px]"
        >
          {t("landing.hero.title")}
        </motion.h1>

        <motion.p
          {...fadeUp(0.25)}
          className="mt-4 max-w-md text-base font-medium leading-relaxed text-deep-sky text-pretty md:mt-6 md:text-xl"
        >
          {t("landing.hero.subtitle")}
        </motion.p>

        <motion.div {...fadeUp(0.4)} className="mt-6 md:mt-9">
          <button
            className={btn("primary", "lg")}
            type="button"
            onClick={onBook}
          >
            {t("landing.hero.cta")}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
